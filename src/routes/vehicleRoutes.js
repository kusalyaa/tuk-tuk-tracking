import express from "express";
import Vehicle from "../models/Vehicle.js";
import LocationLog from "../models/LocationLog.js";
import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

const escapeRegex = (text) => {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

/**
 * @swagger
 * tags:
 *   name: Vehicles
 *   description: Vehicle management endpoints
 */

/**
 * @swagger
 * /api/vehicles:
 *   post:
 *     summary: Create a new vehicle
 *     tags: [Vehicles]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - registrationNumber
 *               - ownerName
 *               - province
 *               - district
 *               - policeStation
 *             properties:
 *               registrationNumber:
 *                 type: string
 *               ownerName:
 *                 type: string
 *               province:
 *                 type: string
 *               district:
 *                 type: string
 *               policeStation:
 *                 type: string
 *               isActive:
 *                 type: boolean
 *     responses:
 *       201:
 *         description: Vehicle created successfully
 *       400:
 *         description: Validation error or duplicate registration
 *       403:
 *         description: Access denied
 *
 *   get:
 *     summary: Get all vehicles with optional filters
 *     tags: [Vehicles]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: province
 *         schema:
 *           type: string
 *       - in: query
 *         name: district
 *         schema:
 *           type: string
 *       - in: query
 *         name: policeStation
 *         schema:
 *           type: string
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: boolean
 *       - in: query
 *         name: registrationNumber
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of vehicles returned
 *       403:
 *         description: Access denied
 */

/**
 * @swagger
 * /api/vehicles/search:
 *   get:
 *     summary: Get vehicle details by registration number
 *     tags: [Vehicles]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: registrationNumber
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Vehicle details returned
 *       400:
 *         description: Missing registration number
 *       404:
 *         description: Vehicle not found
 */

/**
 * @swagger
 * /api/vehicles/available:
 *   get:
 *     summary: Get unique vehicles available in a province/district, optionally within a date range
 *     tags: [Vehicles]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: province
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: district
 *         schema:
 *           type: string
 *       - in: query
 *         name: from
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: to
 *         schema:
 *           type: string
 *           format: date
 *     responses:
 *       200:
 *         description: Matching vehicles returned
 *       400:
 *         description: Missing or invalid query parameters
 */

/**
 * Create/register a vehicle
 */
router.post("/", protect, authorizeRoles("ADMIN"), async (req, res) => {
  try {
    const {
      registrationNumber,
      ownerName,
      province,
      district,
      policeStation,
      isActive,
    } = req.body;

    if (!registrationNumber || !ownerName || !province || !district || !policeStation) {
      return res.status(400).json({
        error:
          "registrationNumber, ownerName, province, district, and policeStation are required",
      });
    }

    const existingVehicle = await Vehicle.findOne({
      registrationNumber: registrationNumber.trim(),
    });

    if (existingVehicle) {
      return res.status(400).json({
        error: "Vehicle with this registration number already exists",
      });
    }

    const vehicle = new Vehicle({
      registrationNumber: registrationNumber.trim(),
      ownerName: ownerName.trim(),
      province: province.trim(),
      district: district.trim(),
      policeStation: policeStation.trim(),
      isActive: isActive !== undefined ? isActive : true,
    });

    const savedVehicle = await vehicle.save();
    res.status(201).json(savedVehicle);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * Get vehicle details by registration number
 * Example:
 * GET /api/vehicles/search?registrationNumber=WP-TUK-0001
 */
router.get("/search", protect, authorizeRoles("ADMIN", "POLICE"), async (req, res) => {
  try {
    const { registrationNumber } = req.query;

    if (!registrationNumber) {
      return res.status(400).json({
        error: "registrationNumber query parameter is required",
      });
    }

    const vehicle = await Vehicle.findOne({
      registrationNumber: {
        $regex: `^${escapeRegex(registrationNumber.trim())}$`,
        $options: "i",
      },
    });

    if (!vehicle) {
      return res.status(404).json({
        error: "Vehicle not found",
      });
    }

    res.json(vehicle);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * Get unique vehicles that appeared in a province/district,
 * optionally during a time range
 *
 * Examples:
 * GET /api/vehicles/available?province=Western&district=Colombo
 * GET /api/vehicles/available?province=Western&district=Colombo&from=2026-04-01&to=2026-04-02
 */
router.get("/available", protect, authorizeRoles("ADMIN", "POLICE"), async (req, res) => {
  try {
    const { province, district, from, to } = req.query;

    if (!province) {
      return res.status(400).json({
        error: "province query parameter is required",
      });
    }

    const logFilter = {
      province: province.trim(),
    };

    if (district) {
      logFilter.district = district.trim();
    }

    if ((from && !to) || (!from && to)) {
      return res.status(400).json({
        error: "Both from and to must be provided together if using a date range",
      });
    }

    if (from && to) {
      const fromDate = new Date(from);
      const toDate = new Date(to);

      if (isNaN(fromDate.getTime()) || isNaN(toDate.getTime())) {
        return res.status(400).json({
          error: "Invalid from/to date format",
        });
      }

      // Include the full 'to' date
      toDate.setHours(23, 59, 59, 999);

      logFilter.timestamp = {
        $gte: fromDate,
        $lte: toDate,
      };
    }

    const uniqueVehicleIds = await LocationLog.distinct("vehicleId", logFilter);

    const vehicles = await Vehicle.find({
      _id: { $in: uniqueVehicleIds },
    });

    res.json({
      province: province.trim(),
      district: district ? district.trim() : null,
      from: from || null,
      to: to || null,
      count: vehicles.length,
      vehicles,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * Get all vehicles with optional filters
 *
 * Examples:
 * GET /api/vehicles
 * GET /api/vehicles?province=Western
 * GET /api/vehicles?district=Colombo
 * GET /api/vehicles?province=Western&district=Colombo
 * GET /api/vehicles?policeStation=Pettah Police Station
 * GET /api/vehicles?province=Western&district=Colombo&isActive=true
 * GET /api/vehicles?registrationNumber=WP-TUK-0001
 */
router.get("/", protect, authorizeRoles("ADMIN", "POLICE"), async (req, res) => {
  try {
    const { province, district, policeStation, isActive, registrationNumber } = req.query;

    const filter = {};

    if (province) {
      filter.province = province.trim();
    }

    if (district) {
      filter.district = district.trim();
    }

    if (policeStation) {
      filter.policeStation = policeStation.trim();
    }

    if (isActive !== undefined) {
      if (isActive !== "true" && isActive !== "false") {
        return res.status(400).json({
          error: "isActive must be either true or false",
        });
      }
      filter.isActive = isActive === "true";
    }

    if (registrationNumber) {
      filter.registrationNumber = {
        $regex: escapeRegex(registrationNumber.trim()),
        $options: "i",
      };
    }

    const vehicles = await Vehicle.find(filter);
    res.json(vehicles);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;