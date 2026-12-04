const express = require("express");
const mongoose = require("mongoose");
const Announcement = require("../models/Announcement");
const AnnouncementRegistration = require("../models/AnnouncementRegistration");
const Setting = require("../models/Setting");
const activity = require("../middleware/activity");
const { migrateLegacyAnnouncement } = require("../utils/announcementMigration");
const { syncPublicationStatuses } = require("../utils/announcementStatus");

const router = express.Router();
const statuses = ["draft", "scheduled", "published", "expired", "archived"];
const actionTypes = ["none", "internal_registration", "internal_details", "external", "whatsapp"];
const fieldTypes = ["text", "email", "tel", "textarea"];
const uploadedImagePattern = /^\/uploads\/images\/[0-9a-f-]{36}\.(?:jpg|png|webp|gif)$/i;

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isHttpUrl(value) {
  if (typeof value !== "string" || value.length > 500) return false;
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

function parseDate(value, label) {
  if (value === "" || value === null || value === undefined) return null;
  if (typeof value !== "string" && !(value instanceof Date)) return { error: `${label} must be a valid date` };
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? { error: `${label} must be a valid date` } : date;
}

function validateAnnouncement(body, adminId) {
  if (!isObject(body)) return { error: "Provide announcement details" };
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const category = typeof body.category === "string" ? body.category.trim() : "";
  const flyerImage = typeof body.flyerImage === "string" ? body.flyerImage.trim() : "";
  const venue = typeof body.venue === "string" ? body.venue.trim() : "";
  const eventTime = typeof body.eventTime === "string" ? body.eventTime.trim() : "";
  const displayType = body.displayType;
  const displayFrequency = body.displayFrequency;
  const status = body.status;
  const publicationStart = parseDate(body.publicationStart, "Publication start");
  const expiryDate = parseDate(body.expiryDate, "Expiry date");

  if (publicationStart?.error) return { error: publicationStart.error };
  if (expiryDate?.error) return { error: expiryDate.error };
  if (!title || title.length > 120 || !description || description.length > 5000) {
    return { error: "Title and description are required and must be within their length limits" };
  }
  if (category.length > 80 || venue.length > 200 || eventTime.length > 40) {
    return { error: "Category, event time, or venue is too long" };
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

  const callToAction = body.callToAction;
  if (!isObject(callToAction) || !actionTypes.includes(callToAction.actionType)) {
    return { error: "Choose a valid call-to-action type" };
  }
  const label = typeof callToAction.label === "string" ? callToAction.label.trim() : "";
  const url = typeof callToAction.url === "string" ? callToAction.url.trim() : "";
  const whatsappNumber = typeof callToAction.whatsappNumber === "string" ? callToAction.whatsappNumber.trim() : "";
  const whatsappMessage = typeof callToAction.whatsappMessage === "string" ? callToAction.whatsappMessage.trim() : "";
  const fields = callToAction.registrationFields;
  if (callToAction.actionType !== "none" && (!label || label.length > 40)) {
    return { error: "A button label of up to 40 characters is required for this action" };
  }
  if (callToAction.actionType === "external" && !isHttpUrl(url)) {
    return { error: "Enter a valid HTTPS or HTTP destination URL" };
  }
  if (
    callToAction.actionType === "whatsapp" &&
    !/^\+?[1-9]\d{7,14}$/.test(whatsappNumber.replace(/[\s()-]/g, ""))
  ) {
    return { error: "Enter a valid WhatsApp number with country code" };
  }
  if (whatsappMessage.length > 500) return { error: "WhatsApp message must be 500 characters or fewer" };

  let registrationFields = [];
  if (callToAction.actionType === "internal_registration") {
    if (!Array.isArray(fields) || fields.length < 2 || fields.length > 12) {
      return { error: "Registration needs between 2 and 12 form fields" };
    }
    const keys = new Set();
    registrationFields = [];
    for (const field of fields) {
      if (
        !isObject(field) ||
        typeof field.key !== "string" ||
        !/^[a-z][a-zA-Z0-9_]{0,39}$/.test(field.key) ||
        keys.has(field.key) ||
        typeof field.label !== "string" ||
        !field.label.trim() ||
        field.label.trim().length > 80 ||
        !fieldTypes.includes(field.type) ||
        typeof field.required !== "boolean" ||
        (field.key === "fullName" && field.type !== "text") ||
        (field.key === "phone" && field.type !== "tel") ||
        (field.key === "email" && field.type !== "email")
      ) {
        return { error: "Registration fields need unique keys, labels, valid input types, and required flags" };
      }
      keys.add(field.key);
      registrationFields.push({
        key: field.key,
        label: field.label.trim(),
        type: field.type,
        required: field.required,
      });
    }
    if (!keys.has("fullName") || !keys.has("phone")) {
      return { error: "Registration forms must include full name and phone number fields" };
    }
  }

  return {
    value: {
      title,
      description,
      category: category || "General",
      flyerImage,
      displayType,
      eventDate,
      eventTime,
      venue,
      callToAction: {
        label: callToAction.actionType === "none" ? "" : label,
        actionType: callToAction.actionType,
        url: callToAction.actionType === "external" ? url : "",
        whatsappNumber: callToAction.actionType === "whatsapp" ? whatsappNumber : "",
        whatsappMessage: callToAction.actionType === "whatsapp" ? whatsappMessage : "",
        registrationFields,
      },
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
      .select("-legacyKey")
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

router.get("/:id/registrations", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid announcement ID" });
    }
    const exists = await Announcement.exists({ _id: req.params.id });
    if (!exists) return res.status(404).json({ success: false, message: "Announcement not found" });
    const registrations = await AnnouncementRegistration.find({ announcement: req.params.id })
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, data: registrations });
  } catch (error) { next(error); }
});

router.delete("/:id", activity("delete", "announcements"), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid announcement ID" });
    }
    const item = await Announcement.findById(req.params.id).select("+legacyKey");
    if (!item) return res.status(404).json({ success: false, message: "Announcement not found" });
    await AnnouncementRegistration.deleteMany({ announcement: item._id });
    await Announcement.deleteOne({ _id: item._id });
    if (item.legacyKey) {
      await Setting.updateOne(
        { key: item.legacyKey },
        { $set: { "value.announcement.enabled": false, "value.legacyAnnouncementMigrated": true } },
      );
    }
    res.json({ success: true, message: "Announcement and its registrations deleted" });
  } catch (error) { next(error); }
});

module.exports = router;
