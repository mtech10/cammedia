const express = require("express");
const bcrypt = require("bcryptjs");
const Admin = require("../models/Admin");
const Message = require("../models/Message");
const Flyer = require("../models/Flyer");
const Event = require("../models/Event");
const Location = require("../models/Location");
const Giving = require("../models/Giving");
const Engagement = require("../models/Engagement");
const ActivityLog = require("../models/ActivityLog");
const Setting = require("../models/Setting");
const givingDefaults = require("../config/givingDefaults");
const { authenticate, authorize } = require("../middleware/auth");
const activity = require("../middleware/activity");

const router = express.Router();
router.use(authenticate);

async function crud(Model, resource) {
  router.route(`/${resource}`)
    .get(authorize(resource), async (req, res, next) => {
      try { res.json({ success: true, data: await Model.find().sort({ createdAt: -1 }) }); }
      catch (error) { next(error); }
    })
    .post(authorize(resource), activity("create", resource), async (req, res, next) => {
      try { res.status(201).json({ success: true, data: await Model.create(req.body) }); }
      catch (error) { next(error); }
    });
  router.route(`/${resource}/:id`)
    .put(authorize(resource), activity("update", resource), async (req, res, next) => {
      try {
        const item = await Model.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!item) return res.status(404).json({ success: false, message: "Record not found" });
        res.json({ success: true, data: item });
      } catch (error) { next(error); }
    })
    .delete(authorize(resource), activity("delete", resource), async (req, res, next) => {
      try {
        const item = await Model.findByIdAndDelete(req.params.id);
        if (!item) return res.status(404).json({ success: false, message: "Record not found" });
        res.json({ success: true, message: "Record deleted" });
      } catch (error) { next(error); }
    });
}

crud(Message, "messages");
crud(Flyer, "flyers");
crud(Event, "events");
crud(Location, "locations");

router.get("/giving-settings", authorize("giving"), async (req, res, next) => {
  try {
    const giving = await Giving.findOne({ active: true }).sort({ updatedAt: -1 }).lean();
    res.json({
      success: true,
      data: giving || { ...givingDefaults, approvedChannels: [...givingDefaults.approvedChannels] },
    });
  } catch (error) { next(error); }
});

router.put("/giving-settings", authorize("giving"), activity("update", "giving"), async (req, res, next) => {
  try {
    const { bankName, accountName, accountNumber, currency, instructions, approvedChannels } = req.body;
    const hasText = (value) => typeof value === "string" && value.trim().length > 0;
    const validChannels = Array.isArray(approvedChannels) &&
      approvedChannels.length <= 10 &&
      approvedChannels.every((channel) => hasText(channel) && channel.trim().length <= 120);

    if (
      !hasText(bankName) || bankName.trim().length > 120 ||
      !hasText(accountName) || accountName.trim().length > 120 ||
      !hasText(accountNumber) || accountNumber.trim().length > 50 ||
      !hasText(currency) || !/^[A-Z]{3}$/i.test(currency.trim()) ||
      typeof instructions !== "string" || instructions.length > 1000 ||
      !validChannels
    ) {
      return res.status(400).json({ success: false, message: "Please provide valid bank, account, currency, instruction, and payment channel details" });
    }

    const data = {
      bankName: bankName.trim(),
      accountName: accountName.trim(),
      accountNumber: accountNumber.trim(),
      currency: currency.trim().toUpperCase(),
      instructions: instructions.trim(),
      approvedChannels: approvedChannels.map((channel) => channel.trim()),
    };
    const giving = await Giving.findOneAndUpdate(
      { active: true },
      { $set: data, $setOnInsert: { active: true } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true, sort: { updatedAt: -1 } },
    );
    res.json({ success: true, data: giving });
  } catch (error) { next(error); }
});

router.get("/engagement", authorize("engagement"), async (req, res, next) => {
  try { res.json({ success: true, data: await Engagement.find().sort({ createdAt: -1 }) }); }
  catch (error) { next(error); }
});
router.put("/engagement/:id", authorize("engagement"), activity("update", "engagement"), async (req, res, next) => {
  try {
    const item = await Engagement.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ success: false, message: "Submission not found" });
    res.json({ success: true, data: item });
  } catch (error) { next(error); }
});

router.get("/settings", authorize("settings"), async (req, res, next) => {
  try { res.json({ success: true, data: await Setting.find().sort({ key: 1 }) }); }
  catch (error) { next(error); }
});
router.put("/settings/:key", authorize("settings"), activity("update", "settings"), async (req, res, next) => {
  try {
    const item = await Setting.findOneAndUpdate({ key: req.params.key }, { key: req.params.key, value: req.body.value }, { upsert: true, new: true });
    res.json({ success: true, data: item });
  } catch (error) { next(error); }
});

router.get("/admins", authorize("*"), async (req, res, next) => {
  try { res.json({ success: true, data: await Admin.find().sort({ name: 1 }) }); }
  catch (error) { next(error); }
});
router.post("/admins", authorize("*"), activity("create", "admins"), async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    if (!["super_admin", "media_admin", "programme_admin", "content_editor", "engagement_admin"].includes(role)) {
      return res.status(400).json({ success: false, message: "Invalid administrator role" });
    }
    const passwordHash = await bcrypt.hash(password, 12);
    const admin = await Admin.create({ name, email, passwordHash, role });
    res.status(201).json({ success: true, data: { id: admin._id, name: admin.name, email: admin.email, role: admin.role } });
  } catch (error) { next(error); }
});

router.get("/activity", authorize("*"), async (req, res, next) => {
  try { res.json({ success: true, data: await ActivityLog.find().populate("admin", "name email role").sort({ createdAt: -1 }).limit(200) }); }
  catch (error) { next(error); }
});

module.exports = router;
