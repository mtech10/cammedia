const mongoose = require("mongoose");
const locationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  address: { type: String, required: true },
  schedule: { type: String, default: "" },
  phone: { type: String, default: "" },
  email: { type: String, default: "" },
  mapUrl: { type: String, default: "" },
  published: { type: Boolean, default: true },
}, { timestamps: true });
module.exports = mongoose.model("Location", locationSchema);
