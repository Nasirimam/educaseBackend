const express = require("express");
const { body, query, validationResult } = require("express-validator");
const { SchoolModel } = require("../model/school.model");

const schoolRouter = express.Router();

// --- Helper for distance (Haversine Formula) ---
function toRad(d) {
  return (d * Math.PI) / 180;
}
function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371; // km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// --- Add School API ---
schoolRouter.post(
  "/addSchool",
  [
    body("name").trim().notEmpty().withMessage("Name is required"),
    body("address").trim().notEmpty().withMessage("Address is required"),
    body("latitude")
      .isFloat({ min: -90, max: 90 })
      .withMessage("Latitude must be between -90 and 90"),
    body("longitude")
      .isFloat({ min: -180, max: 180 })
      .withMessage("Longitude must be between -180 and 180"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const school = new SchoolModel(req.body);
      await school.save();
      return res.status(201).json({
        message: "School added successfully",
        id: school._id,
      });
    } catch (err) {
      console.error("Error adding school:", err);
      return res.status(500).json({ message: "Internal Server Error" });
    }
  }
);

// --- List Schools API ---
schoolRouter.get(
  "/listSchools",
  [
    query("lat")
      .exists()
      .withMessage("Latitude is required")
      .bail()
      .isFloat({ min: -90, max: 90 }),
    query("lng")
      .exists()
      .withMessage("Longitude is required")
      .bail()
      .isFloat({ min: -180, max: 180 }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);

    try {
      const schools = await SchoolModel.find();
      const data = schools
        .map((s) => ({
          id: s._id,
          name: s.name,
          address: s.address,
          latitude: s.latitude,
          longitude: s.longitude,
          distance_km: Number(
            haversine(lat, lng, s.latitude, s.longitude).toFixed(2)
          ),
        }))
        .sort((a, b) => a.distance_km - b.distance_km);

      return res.json({ count: data.length, schools: data });
    } catch (err) {
      console.error("Error listing schools:", err);
      return res.status(500).json({ message: "Internal Server Error" });
    }
  }
);

module.exports = schoolRouter;
