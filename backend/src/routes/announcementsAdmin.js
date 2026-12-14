const express = require("express");
const mongoose = require("mongoose");
const Announcement = require("../models/Announcement");
const Setting = require("../models/Setting");
const activity = require("../middleware/activity");
const { migrateLegacyAnnouncement } = require("../utils/announcementMigration");
const { syncPublicationStatuses } = require("../utils/announcementStatus");

const router = express.Router();
const statuses = ["draft", "scheduled", "published", "expired", "archived"];
const uploadedImagePattern = /^\/uploads\/images\/[0-9a-f-]{36}\.(?:jpg|png|webp|gif)$/i;

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function parseDate(value, label) {
  if (value === "" || value === null || value === undefined) return null;
  if (typeof value !== "string" && !(value instanceof Date)) return { error: `${label} must be a valid date` };
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? { error: `${label} must be a valid date` } : date;
}

function validateAnnouncement(body, adminId) {
  if (!isObject(body)) return { error: "Provide announcement details" };
  if (
    (body.title != null && typeof body.title !== "string") ||
    (body.description != null && typeof body.description !== "string")
  ) {
    return { error: "Title and description must be text" };
  }
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const flyerImage = typeof body.flyerImage === "string" ? body.flyerImage.trim() : "";
  const venue = typeof body.venue === "string" ? body.venue.trim() : "";
  const eventTime = typeof body.eventTime === "string" ? body.eventTime.trim() : "";
  const displayType = body.displayType || "popup";
  const displayFrequency = body.displayFrequency || "session";
  const status = body.status || "draft";
  const publicationStart = parseDate(body.publicationStart, "Publication start");
  const expiryDate = parseDate(body.expiryDate, "Expiry date");

  if (publicationStart?.error) return { error: publicationStart.error };
  if (expiryDate?.error) return { error: expiryDate.error };
  if (title.length > 120 || description.length > 5000) {
    return { error: "Title or description exceeds its character limit" };
  }
  if (venue.length > 200 || eventTime.length > 40) {
    return { error: "Event time or venue is too long" };
  }
  if (!["popup", "banner"].includes(displayType) || !["session", "24hours", "persistent", "visit"].includes(displayFrequency)) {
    return { error: "Choose a valid display type and frequency" };
  }
  if (!statuses.includes(status) || ["expired", "archived"].includes(status)) {
    return { error: "Choose draft, scheduled, or published status" };
  }
  if (publicationStart && expiryDate && expiryDate <= publicationStart) {
    return { error: "Expiry date must be after the publication start date" };
  }
  if (status === "scheduled" && (!publicationStart || publicationStart <= new Date())) {
    return { error: "Scheduled announcements need a future publication start date" };
  }
  if (status === "published" && publicationStart && publicationStart > new Date()) {
    return { error: "Choose scheduled status for a future publication date" };
  }
  if (status === "published" && expiryDate && expiryDate <= new Date()) {
    return { error: "An announcement cannot be published after its expiry date" };
  }
  if (flyerImage && !uploadedImagePattern.test(flyerImage)) {
    return { error: "Upload a valid announcement flyer" };
  }
  const eventDate = body.eventDate ? parseDate(body.eventDate, "Event date") : null;
  if (eventDate?.error) return { error: eventDate.error };

  return {
    value: {
      title,
      description,
      flyerImage,
      displayType,
      eventDate,
      eventTime,
      venue,
      displayFrequency,
      publicationStart,
      expiryDate,
      status,
      createdBy: adminId,
    },
  };
}

router.get("/", async (req, res, next) => {
  try {
    await migrateLegacyAnnouncement();
    await syncPublicationStatuses();
    const filter = {};
    if (statuses.includes(req.query.status)) filter.status = req.query.status;
    const announcements = await Announcement.find(filter)
      .select("-legacyKey -category -callToAction")
      .sort({ featured: -1, updatedAt: -1 });
    res.json({ success: true, data: announcements });
  } catch (error) { next(error); }
});

router.post("/", activity("create", "announcements"), async (req, res, next) => {
  try {
    const result = validateAnnouncement(req.body, req.admin._id);
    if (result.error) return res.status(400).json({ success: false, message: result.error });
    const item = await Announcement.create(result.value);
    res.status(201).json({ success: true, data: item });
  } catch (error) { next(error); }
});

router.put("/:id", activity("update", "announcements"), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid announcement ID" });
    }
    const existing = await Announcement.findById(req.params.id).select("+legacyKey");
    if (!existing) return res.status(404).json({ success: false, message: "Announcement not found" });
    const result = validateAnnouncement(req.body, existing.createdBy || req.admin._id);
    if (result.error) return res.status(400).json({ success: false, message: result.error });
    const item = await Announcement.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          ...result.value,
          featured: existing.featured && ["published", "scheduled"].includes(result.value.status),
          legacyKey: existing.legacyKey,
        },
      },
      { new: true, runValidators: true },
    );
    res.json({ success: true, data: item });
  } catch (error) { next(error); }
});

router.put("/:id/publish", activity("publish", "announcements"), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid announcement ID" });
    }
    const item = await Announcement.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: "Announcement not found" });
    if (item.expiryDate && item.expiryDate <= new Date()) {
      return res.status(400).json({ success: false, message: "This announcement has expired" });
    }
    item.status = item.publicationStart && item.publicationStart > new Date() ? "scheduled" : "published";
    await item.save();
    res.json({ success: true, data: item });
  } catch (error) { next(error); }
});

router.put("/:id/unpublish", activity("unpublish", "announcements"), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid announcement ID" });
    }
    const item = await Announcement.findByIdAndUpdate(
      req.params.id,
      { $set: { status: "draft", featured: false } },
      { new: true },
    );
    if (!item) return res.status(404).json({ success: false, message: "Announcement not found" });
    res.json({ success: true, data: item });
  } catch (error) { next(error); }
});

router.put("/:id/archive", activity("archive", "announcements"), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid announcement ID" });
    }
    const item = await Announcement.findByIdAndUpdate(
      req.params.id,
      { $set: { status: "archived", featured: false } },
      { new: true },
    );
    if (!item) return res.status(404).json({ success: false, message: "Announcement not found" });
    res.json({ success: true, data: item });
  } catch (error) { next(error); }
});

router.put("/:id/feature", activity("feature", "announcements"), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id) || typeof req.body?.featured !== "boolean") {
      return res.status(400).json({ success: false, message: "Provide a valid announcement and featured value" });
    }
    const item = await Announcement.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: "Announcement not found" });
    if (req.body.featured && !["published", "scheduled"].includes(item.status)) {
      return res.status(400).json({ success: false, message: "Only published or scheduled announcements can be featured" });
    }
    if (req.body.featured) {
      await Announcement.updateMany({ featured: true, _id: { $ne: item._id } }, { $set: { featured: false } });
    }
    item.featured = req.body.featured;
    await item.save();
    res.json({ success: true, data: item });
  } catch (error) { next(error); }
});

router.delete("/:id", activity("delete", "announcements"), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid announcement ID" });
    }
    const item = await Announcement.findById(req.params.id).select("+legacyKey");
    if (!item) return res.status(404).json({ success: false, message: "Announcement not found" });
    await Announcement.deleteOne({ _id: item._id });
    if (item.legacyKey) {
      await Setting.updateOne(
        { key: item.legacyKey },
        { $set: { "value.announcement.enabled": false, "value.legacyAnnouncementMigrated": true } },
      );
    }
    res.json({ success: true, message: "Announcement deleted" });
  } catch (error) { next(error); }
});

module.exports = router;
