const mongoose = require("mongoose");

const announcementRegistrationSchema = new mongoose.Schema({
  announcement: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Announcement",
    required: true,
    index: true,
  },
  answers: { type: mongoose.Schema.Types.Mixed, required: true },
  fieldLabels: { type: mongoose.Schema.Types.Mixed, default: {} },
  fullName: { type: String, trim: true, maxlength: 120, default: "" },
  phone: { type: String, trim: true, maxlength: 30, default: "" },
  email: { type: String, trim: true, lowercase: true, maxlength: 254, default: "" },
}, { timestamps: true });

announcementRegistrationSchema.index({ announcement: 1, createdAt: -1 });

module.exports = mongoose.model("AnnouncementRegistration", announcementRegistrationSchema);
