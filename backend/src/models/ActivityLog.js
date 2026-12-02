const mongoose = require("mongoose");
const activityLogSchema = new mongoose.Schema({
  admin: { type: mongoose.Schema.Types.ObjectId, ref: "Admin" },
  action: { type: String, required: true },
  resource: { type: String, required: true },
  resourceId: { type: String },
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  ipAddress: { type: String },
}, { timestamps: true });
module.exports = mongoose.model("ActivityLog", activityLogSchema);
