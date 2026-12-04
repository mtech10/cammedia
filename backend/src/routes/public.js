const express = require("express");
const Message = require("../models/Message");
const Event = require("../models/Event");
const Location = require("../models/Location");
const Giving = require("../models/Giving");
const Engagement = require("../models/Engagement");
const Setting = require("../models/Setting");
const { normalizeGiving } = require("../utils/giving");
const siteConfigDefaults = require("../config/siteConfigDefaults");
const { normalizeSiteConfig } = require("../utils/siteConfig");
const announcementPublicRoutes = require("./announcementsPublic");

const router = express.Router();
router.use(announcementPublicRoutes);

router.get("/messages", async (req, res, next) => {
  try {
    const { search = "", page = 1, limit = 12 } = req.query;
    const filter = { published: true };
    if (search) filter.$text = { $search: search };
    const safeLimit = Math.min(Number(limit) || 12, 50);
    const skip = (Math.max(Number(page) || 1, 1) - 1) * safeLimit;
    const [items, total] = await Promise.all([
      Message.find(filter).sort({ preachedAt: -1, createdAt: -1 }).skip(skip).limit(safeLimit),
      Message.countDocuments(filter),
    ]);
    res.json({ success: true, data: items, pagination: { page: Number(page), limit: safeLimit, total } });
  } catch (error) { next(error); }
});

router.get("/events", async (req, res, next) => {
  try {
    const now = new Date();
    res.json({
      success: true,
      data: await Event.find({
        published: true,
        $or: [
          { startsAt: { $gte: now } },
          { startsAt: { $lte: now }, endsAt: { $gte: now } },
        ],
      }).sort({ startsAt: 1 }),
    });
  }
  catch (error) { next(error); }
});
router.get("/locations", async (req, res, next) => {
  try { res.json({ success: true, data: await Location.find({ published: true }) }); }
  catch (error) { next(error); }
});
router.get("/giving", async (req, res, next) => {
  try {
    const giving = await Giving.findOne({ active: true }).sort({ updatedAt: -1 }).lean();
    res.json({ success: true, data: normalizeGiving(giving) });
  }
  catch (error) { next(error); }
});
router.get("/site-config", async (req, res, next) => {
  try {
    const setting = await Setting.findOne({ key: "site-config" }).lean();
    res.json({
      success: true,
      data: normalizeSiteConfig(setting?.value || siteConfigDefaults),
      version: setting?.updatedAt?.toISOString() || "default",
    });
  } catch (error) { next(error); }
});
router.post("/engagement", async (req, res, next) => {
  try {
    const { type, name, email, phone, message, visitorDetails } = req.body;
    const hasText = (value) => typeof value === "string" && value.trim().length > 0;
    if (!["prayer", "visitor"].includes(type) || !hasText(name) || !hasText(phone)) {
      return res.status(400).json({ success: false, message: "Please provide your name, phone number, and submission type" });
    }
    if (type === "prayer" && !hasText(message)) {
      return res.status(400).json({ success: false, message: "Please enter your prayer request" });
    }
    if (
      type === "visitor" &&
      (
        !hasText(email) ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        !hasText(visitorDetails?.location) ||
        !hasText(visitorDetails?.relationshipStatus) ||
        !hasText(visitorDetails?.gender) ||
        !["yes", "no"].includes(visitorDetails?.willingToJoin)
      )
    ) {
      return res.status(400).json({ success: false, message: "Please complete all required visitor details" });
    }
    await Engagement.create({ type, name, email, phone, message, visitorDetails });
    res.status(201).json({ success: true, message: "Your submission has been received" });
  } catch (error) { next(error); }
});

module.exports = router;
