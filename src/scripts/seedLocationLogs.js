import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import Vehicle from "../models/Vehicle.js";
import LocationLog from "../models/LocationLog.js";
import connectDB from "../config/db.js";

dotenv.config();

const randomOffset = () => (Math.random() - 0.5) * 0.1;

const baseCoordinates = {
  Colombo: { lat: 6.9271, lng: 79.8612 },
  Gampaha: { lat: 7.0917, lng: 79.9999 },
  Kalutara: { lat: 6.5854, lng: 79.9607 },
  Kandy: { lat: 7.2906, lng: 80.6337 },
  Galle: { lat: 6.0535, lng: 80.2210 },
  Jaffna: { lat: 9.6615, lng: 80.0255 },
  Trincomalee: { lat: 8.5874, lng: 81.2152 },
  Kurunegala: { lat: 7.4863, lng: 80.3623 },
  Anuradhapura: { lat: 8.3114, lng: 80.4037 },
  Ratnapura: { lat: 6.6828, lng: 80.3992 },
};

const getBaseCoordinate = (district) => {
  return baseCoordinates[district] || { lat: 7.0, lng: 80.0 };
};

const generateLogsForVehicle = (vehicle) => {
  const logs = [];
  const now = new Date();

  for (let day = 7; day >= 1; day--) {
    for (let ping = 0; ping < 4; ping++) {
      const date = new Date(now);
      date.setDate(now.getDate() - day);
      date.setHours(8 + ping * 3, 0, 0, 0);

      const base = getBaseCoordinate(vehicle.district);

      logs.push({
        vehicleId: vehicle._id,
        latitude: +(base.lat + randomOffset()).toFixed(6),
        longitude: +(base.lng + randomOffset()).toFixed(6),
        province: vehicle.province,
        district: vehicle.district,
        timestamp: date,
      });
    }
  }

  return logs;
};

const seedLocationLogs = async () => {
  try {
    await connectDB();

    await LocationLog.deleteMany();

    const vehicles = await Vehicle.find();

    let allLogs = [];
    for (const vehicle of vehicles) {
      allLogs.push(...generateLogsForVehicle(vehicle));
    }

    const savedLogs = await LocationLog.insertMany(allLogs);

    const outputDir = path.resolve("output");
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir);
    }

    fs.writeFileSync(
      path.join(outputDir, "locationLogs.json"),
      JSON.stringify(savedLogs, null, 2)
    );

    console.log(`Seeded ${savedLogs.length} location logs`);
    process.exit();
  } catch (error) {
    console.error("Location log seeding failed:", error.message);
    process.exit(1);
  }
};

seedLocationLogs();