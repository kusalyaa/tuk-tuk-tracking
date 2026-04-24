import mongoose from "mongoose";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import Vehicle from "../models/Vehicle.js";
import { policeStations } from "../data/masterData.js";
import connectDB from "../config/db.js";

dotenv.config();

const randomItem = (arr) => arr[Math.floor(Math.random() * arr.length)];

const generateRegistrationNumber = (index) => {
  return `WP-TUK-${String(index).padStart(4, "0")}`;
};

const generateVehicles = (count = 200) => {
  const vehicles = [];

  for (let i = 1; i <= count; i++) {
    const station = randomItem(policeStations);

    vehicles.push({
      registrationNumber: generateRegistrationNumber(i),
      ownerName: `Owner ${i}`,
      province: station.province,
      district: station.district,
      policeStation: station.name,
      isActive: true,
    });
  }

  return vehicles;
};

const seedVehicles = async () => {
  try {
    await connectDB();

    await Vehicle.deleteMany();

    const vehicles = generateVehicles(200);
    const savedVehicles = await Vehicle.insertMany(vehicles);

    const outputDir = path.resolve("output");
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir);
    }

    fs.writeFileSync(
      path.join(outputDir, "vehicles.json"),
      JSON.stringify(savedVehicles, null, 2)
    );

    console.log(`Seeded ${savedVehicles.length} vehicles`);
    process.exit();
  } catch (error) {
    console.error("Vehicle seeding failed:", error.message);
    process.exit(1);
  }
};

seedVehicles();