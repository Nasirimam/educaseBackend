const mongoose = require("mongoose");

const schoolSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "School name is required"],
      trim: true,
    },
    address: {
      type: String,
      required: [true, "Address is required"],
      trim: true,
    },
    latitude: {
      type: Number,
      required: [true, "Latitude is required"],
      min: -90,
      max: 90,
    },
    longitude: {
      type: Number,
      required: [true, "Longitude is required"],
      min: -180,
      max: 180,
    },
  },
  {
    timestamps: true,
  }
);

const SchoolModel = mongoose.model("school", schoolSchema);

module.exports = {
  SchoolModel,
};
