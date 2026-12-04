const mongoose = require("mongoose");

const registrationFieldSchema = new mongoose.Schema({
  key: { type: String, required: true, trim: true, maxlength: 40 },
  label: { type: String, required: true, trim: true, maxlength: 80 },
  type: { type: String, enum: ["text", "email", "tel", "textarea"], default: "text" },
  required: { type: Boolean, default: false },
}, { _id: false });

const callToActionSchema = new mongoose.Schema({
  label: { type: String, trim: true, maxlength: 40, default: "" },
  actionType: {
    type: String,
    enum: ["none", "internal_registration", "internal_details", "external", "whatsapp"],
    default: "none",
  },
  url: { type: String, trim: true, maxlength: 500, default: "" },
  whatsappNumber: { type: String, trim: true, maxlength: 20, default: "" },
  whatsappMessage: { type: String, trim: true, maxlength: 500, default: "" },
  registrationFields: { type: [registrationFieldSchema], default: [] },
}, { _id: false });

const announcementSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, required: true, trim: true, maxlength: 5000 },
  category: { type: String, trim: true, maxlength: 80, default: "General" },
  flyerImage: { type: String, trim: true, maxlength: 500, default: "" },
  displayType: { type: String, enum: ["popup", "banner"], required: true, default: "popup" },
  eventDate: { type: Date, default: null },
  eventTime: { type: String, trim: true, maxlength: 40, default: "" },
  venue: { type: String, trim: true, maxlength: 200, default: "" },
  callToAction: { type: callToActionSchema, default: () => ({}) },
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
