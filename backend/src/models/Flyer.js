const mongoose = require("mongoose");

const flyerSchema = new mongoose.Schema({
  title: { type: String, required: true },
  imageUrl: { type: String, required: true },
  type: { type: String, enum: ["weekly", "monthly", "archive"], default: "weekly" },
  status: { type: String, enum: ["draft", "published", "archived"], default: "published" },
  publishDate: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model("Flyer", flyerSchema);
