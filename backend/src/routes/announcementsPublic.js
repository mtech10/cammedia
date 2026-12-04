const express = require("express");
const mongoose = require("mongoose");
const Announcement = require("../models/Announcement");
const AnnouncementRegistration = require("../models/AnnouncementRegistration");
const { migrateLegacyAnnouncement } = require("../utils/announcementMigration");
const { syncPublicationStatuses } = require("../utils/announcementStatus");

const router = express.Router();

function publicAnnouncementQuery(id, now) {
  const query = {
    status: "published",
    $and: [
      { $or: [{ publicationStart: null }, { publicationStart: { $lte: now } }] },
      { $or: [{ expiryDate: null }, { expiryDate: { $gt: now } }] },
    ],
  };
  if (id) query._id = id;
  return query;
}

function publicFields(announcement) {
  const result = announcement.toObject();
  delete result.createdBy;
  delete result.legacyKey;
  delete result.__v;
  return result;
}

router.get("/announcements", async (req, res, next) => {
  try {
    await migrateLegacyAnnouncement();
    await syncPublicationStatuses();
    const announcements = await Announcement.find(publicAnnouncementQuery(null, new Date()))
      .select("-createdBy -legacyKey")
      .sort({ featured: -1, publicationStart: 1, createdAt: 1 })
      .lean();
    res.json({ success: true, data: announcements });
  } catch (error) { next(error); }
});

router.get("/announcements/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ success: false, message: "Announcement not found" });
    }
    await syncPublicationStatuses();
    const announcement = await Announcement.findOne(publicAnnouncementQuery(req.params.id, new Date()))
      .select("-createdBy -legacyKey");
    if (!announcement) return res.status(404).json({ success: false, message: "Announcement not found" });
    res.json({ success: true, data: publicFields(announcement) });
  } catch (error) { next(error); }
});

router.post("/announcements/:id/registrations", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ success: false, message: "Announcement not found" });
    }
    await syncPublicationStatuses();
    const announcement = await Announcement.findOne(publicAnnouncementQuery(req.params.id, new Date()))
      .select("callToAction");
    if (!announcement || announcement.callToAction.actionType !== "internal_registration") {
      return res.status(404).json({ success: false, message: "Registration is not available for this announcement" });
    }
    const answers = req.body?.answers;
    if (!answers || typeof answers !== "object" || Array.isArray(answers)) {
      return res.status(400).json({ success: false, message: "Provide the registration form answers" });
    }

    const allowedKeys = new Set(announcement.callToAction.registrationFields.map((field) => field.key));
    const cleanedAnswers = {};
    for (const [key, rawValue] of Object.entries(answers)) {
      if (!allowedKeys.has(key)) continue;
      const field = announcement.callToAction.registrationFields.find((item) => item.key === key);
      const maxLength = key === "fullName" ? 120 : key === "phone" ? 30 : field.type === "email" ? 254 : 2000;
      if (typeof rawValue !== "string" || rawValue.length > maxLength) {
        return res.status(400).json({ success: false, message: "Registration answers must be valid text" });
      }
      cleanedAnswers[key] = rawValue.trim();
    }
    for (const field of announcement.callToAction.registrationFields) {
      const value = cleanedAnswers[field.key] || "";
      if (field.required && !value) {
        return res.status(400).json({ success: false, message: `${field.label} is required` });
      }
      if (field.type === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        return res.status(400).json({ success: false, message: `Enter a valid ${field.label.toLowerCase()}` });
      }
      if (field.type === "tel" && value && !/^[+()\d\s-]{7,30}$/.test(value)) {
        return res.status(400).json({ success: false, message: `Enter a valid ${field.label.toLowerCase()}` });
      }
    }
    const fullName = cleanedAnswers.fullName || "";
    const phone = cleanedAnswers.phone || "";
    const email = cleanedAnswers.email || "";
    await AnnouncementRegistration.create({
      announcement: announcement._id,
      answers: cleanedAnswers,
      fieldLabels: Object.fromEntries(announcement.callToAction.registrationFields.map((field) => [field.key, field.label])),
      fullName,
      phone,
      email,
    });
    res.status(201).json({ success: true, message: "Your registration has been received" });
  } catch (error) { next(error); }
});

module.exports = router;
