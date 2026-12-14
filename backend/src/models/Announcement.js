const mongoose = require("mongoose");

const announcementSchema = new mongoose.Schema({
  title: { type: String, trim: true, maxlength: 120, default: "" },
  description: { type: String, trim: true, maxlength: 5000, default: "" },
  flyerImage: { type: String, trim: true, maxlength: 500, default: "" },
  displayType: { type: String, enum: ["popup", "banner"], default: "popup" },
  eventDate: { type: Date, default: null },
  eventTime: { type: String, trim: true, maxlength: 40, default: "" },
  venue: { type: String, trim: true, maxlength: 200, default: "" },
  displayFrequency: {
    type: String,
    enum: ["session", "24hours", "persistent", "visit"],
    default: "session",
  },
  publicationStart: { type: Date, default: null },
  expiryDate: { type: Date, default: null },
  status: {
    type: String,
    enum: ["draft", "scheduled", "published", "expired", "archived"],
    default: "draft",
  },
  featured: { type: Boolean, default: false },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "Admin" },
  legacyKey: { type: String, unique: true, sparse: true, select: false },
}, { timestamps: true });

announcementSchema.index(
  { featured: 1 },
  { unique: true, partialFilterExpression: { featured: true } },
);
announcementSchema.index({ status: 1, publicationStart: 1, expiryDate: 1 });

module.exports = mongoose.model("Announcement", announcementSchema);
