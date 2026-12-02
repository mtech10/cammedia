const mongoose = require("mongoose");

const engagementSchema = new mongoose.Schema({
  type: { type: String, enum: ["prayer", "visitor"], required: true },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, trim: true, lowercase: true },
  phone: { type: String, trim: true, maxlength: 30 },
  message: { type: String, trim: true, maxlength: 3000 },
  visitorDetails: { type: mongoose.Schema.Types.Mixed, default: {} },
  status: { type: String, enum: ["new", "in_progress", "completed"], default: "new" },
}, { timestamps: true });

engagementSchema.index({ type: 1, status: 1, createdAt: -1 });
module.exports = mongoose.model("Engagement", engagementSchema);
