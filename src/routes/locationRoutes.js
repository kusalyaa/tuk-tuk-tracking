/**
 * @swagger
 * tags:
 *   name: Locations
 *   description: Location tracking endpoints
 */

/**
 * @swagger
 * /api/locations:
 *   post:
 *     summary: Save a location update
 *     tags: [Locations]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - vehicleId
 *               - latitude
 *               - longitude
 *               - province
 *               - district
 *             properties:
 *               vehicleId:
 *                 type: string
 *               latitude:
 *                 type: number
 *               longitude:
 *                 type: number
 *               province:
 *                 type: string
 *               district:
 *                 type: string
 *               timestamp:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       201:
 *         description: Location log saved
 *       400:
 *         description: Validation error
 *       404:
 *         description: Vehicle not found
 */

/**
 * @swagger
 * /api/locations/vehicle/{vehicleId}/latest:
 *   get:
 *     summary: Get latest location for a vehicle
 *     tags: [Locations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: vehicleId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Latest location returned
 *       404:
 *         description: No location logs found
 */

/**
 * @swagger
 * /api/locations/vehicle/{vehicleId}/history:
 *   get:
 *     summary: Get location history for a vehicle
 *     tags: [Locations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: vehicleId
 *         required: true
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
 *         description: Vehicle history returned
 */

/**
 * @swagger
 * /api/locations/province/{province}:
 *   get:
 *     summary: Get logs by province
 *     tags: [Locations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: province
 *         required: true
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
 *         description: Province logs returned
 */

/**
 * @swagger
 * /api/locations/district/{district}:
 *   get:
 *     summary: Get logs by district
 *     tags: [Locations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: district
 *         required: true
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
 *         description: District logs returned
 */
import express from "express";
import LocationLog from "../models/LocationLog.js";
import Vehicle from "../models/Vehicle.js";
import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

router.post("/", protect, authorizeRoles("TRACKER", "ADMIN"), async (req, res) => {
  try {
    const { vehicleId, latitude, longitude, province, district, timestamp } = req.body;

    if (!vehicleId || latitude === undefined || longitude === undefined || !province || !district) {
      return res.status(400).json({
        error: "vehicleId, latitude, longitude, province, and district are required",
      });
    }

    if (typeof latitude !== "number" || latitude < -90 || latitude > 90) {
      return res.status(400).json({
        error: "Latitude must be a number between -90 and 90",
      });
    }

    if (typeof longitude !== "number" || longitude < -180 || longitude > 180) {
      return res.status(400).json({
        error: "Longitude must be a number between -180 and 180",
      });
    }

    if (timestamp && isNaN(new Date(timestamp).getTime())) {
      return res.status(400).json({
        error: "Invalid timestamp format",
      });
    }

    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) {
      return res.status(404).json({ error: "Vehicle not found" });
    }

    const locationLog = new LocationLog({
      vehicleId,
      latitude,
      longitude,
      province: province.trim(),
      district: district.trim(),
      timestamp,
    });

    const savedLog = await locationLog.save();

    res.status(201).json(savedLog);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.get(
  "/vehicle/:vehicleId/latest",
  protect,
  authorizeRoles("ADMIN", "POLICE"),
  async (req, res) => {
    try {
      const latestLog = await LocationLog.findOne({
        vehicleId: req.params.vehicleId,
      })
        .sort({ timestamp: -1 })
        .populate("vehicleId");

      if (!latestLog) {
        return res.status(404).json({ error: "No location logs found for this vehicle" });
      }

      res.json(latestLog);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

router.get(
  "/vehicle/:vehicleId/history",
  protect,
  authorizeRoles("ADMIN", "POLICE"),
  async (req, res) => {
    try {
      const { from, to } = req.query;

      const filter = {
        vehicleId: req.params.vehicleId,
      };

      if (from || to) {
        filter.timestamp = {};
        if (from) filter.timestamp.$gte = new Date(from);
        if (to) filter.timestamp.$lte = new Date(to);
      }

      const logs = await LocationLog.find(filter)
        .sort({ timestamp: 1 })
        .populate("vehicleId");

      res.json(logs);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

router.get(
  "/province/:province",
  protect,
  authorizeRoles("ADMIN", "POLICE"),
  async (req, res) => {
    try {
      const { from, to } = req.query;

      const filter = {
        province: req.params.province,
      };

      if (from || to) {
        filter.timestamp = {};
        if (from) filter.timestamp.$gte = new Date(from);
        if (to) filter.timestamp.$lte = new Date(to);
      }

      const logs = await LocationLog.find(filter)
        .sort({ timestamp: -1 })
        .populate("vehicleId");

      res.json(logs);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

router.get(
  "/district/:district",
  protect,
  authorizeRoles("ADMIN", "POLICE"),
  async (req, res) => {
    try {
      const { from, to } = req.query;

      const filter = {
        district: req.params.district,
      };

      if (from || to) {
        filter.timestamp = {};
        if (from) filter.timestamp.$gte = new Date(from);
        if (to) filter.timestamp.$lte = new Date(to);
      }

      const logs = await LocationLog.find(filter)
        .sort({ timestamp: -1 })
        .populate("vehicleId");

      res.json(logs);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

export default router;