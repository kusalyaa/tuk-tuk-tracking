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
 *     summary: Get all vehicles
 *     tags: [Vehicles]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of vehicles
 *       403:
 *         description: Access denied
 */
import express from "express";
import Vehicle from "../models/Vehicle.js";
import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

router.post("/", protect, authorizeRoles("ADMIN"), async (req, res) => {
  try {
    const { registrationNumber, ownerName, province, district, policeStation, isActive } = req.body;

    if (!registrationNumber || !ownerName || !province || !district || !policeStation) {
      return res.status(400).json({
        error: "registrationNumber, ownerName, province, district, and policeStation are required",
      });
    }

    const existingVehicle = await Vehicle.findOne({ registrationNumber });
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
      isActive,
    });

    const savedVehicle = await vehicle.save();
    res.status(201).json(savedVehicle);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.get("/", protect, authorizeRoles("ADMIN", "POLICE"), async (req, res) => {
  try {
    const vehicles = await Vehicle.find();
    res.json(vehicles);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;