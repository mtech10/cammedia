const express = require("express");
const bcrypt = require("bcryptjs");
const Admin = require("../models/Admin");
const Message = require("../models/Message");
const Event = require("../models/Event");
const Location = require("../models/Location");
const Giving = require("../models/Giving");
const Engagement = require("../models/Engagement");
const ActivityLog = require("../models/ActivityLog");
const Setting = require("../models/Setting");
const { normalizeGiving } = require("../utils/giving");
const { normalizeSiteConfig } = require("../utils/siteConfig");
const { authenticate, authorize } = require("../middleware/auth");
const { uploadMedia } = require("../middleware/mediaUpload");
const activity = require("../middleware/activity");
const announcementAdminRoutes = require("./announcementsAdmin");

const router = express.Router();
router.use(authenticate);
router.use("/announcements", authorize("announcements"), announcementAdminRoutes);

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
crud(Event, "events");
crud(Location, "locations");

router.post("/media/:kind", (req, res, next) => {
  const resource = req.params.kind === "event-thumbnail"
    ? "events"
    : req.params.kind === "giving-logo"
      ? "giving"
      : req.params.kind === "site-flyer"
      ? "announcements"
      : "messages";
  authorize(resource)(req, res, next);
}, uploadMedia, (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: "Choose a file to upload" });
  }
  const directory = req.params.kind === "audio" ? "audio" : "images";
  res.status(201).json({
    success: true,
    data: {
      url: `/uploads/${directory}/${req.file.filename}`,
      filename: req.file.originalname,
      contentType: req.file.mimetype,
    },
  });
});

router.get("/overview", async (req, res, next) => {
  try {
    const canViewPrayerRequests = req.admin.role === "super_admin";
    const [messages, events, locations, giving, prayerRequests, visitors, admins] = await Promise.all([
      Message.countDocuments(),
      Event.countDocuments(),
      Location.countDocuments(),
      Giving.countDocuments({ active: true }),
      canViewPrayerRequests ? Engagement.countDocuments({ type: "prayer" }) : Promise.resolve(null),
      Engagement.countDocuments({ type: "visitor" }),
      req.admin.role === "super_admin" ? Admin.countDocuments() : Promise.resolve(null),
    ]);
    res.json({
      success: true,
      data: { messages, events, locations, giving, prayerRequests, visitors, admins },
    });
  } catch (error) { next(error); }
});

router.get("/giving-settings", authorize("giving"), async (req, res, next) => {
  try {
    const giving = await Giving.findOne({ active: true }).sort({ updatedAt: -1 }).lean();
    res.json({ success: true, data: normalizeGiving(giving) });
  } catch (error) { next(error); }
});

router.put("/giving-settings", authorize("giving"), activity("update", "giving"), async (req, res, next) => {
  try {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return res.status(400).json({ success: false, message: "Provide giving details" });
    }
    const hasText = (value) => typeof value === "string" && value.trim().length > 0;
    const accounts = Array.isArray(req.body.accounts) ? req.body.accounts : [req.body];
    const approvedChannels = req.body.approvedChannels || [];
    const instructions = req.body.instructions ?? "";
    const validAccounts = accounts.length > 0 && accounts.length <= 10 && accounts.every((account) =>
      account &&
      hasText(account.bankName) && account.bankName.trim().length <= 120 &&
      hasText(account.accountName) && account.accountName.trim().length <= 120 &&
      hasText(account.accountNumber) && account.accountNumber.trim().length <= 50 &&
      hasText(account.currency) && /^[A-Z]{3}$/i.test(account.currency.trim()) &&
      (account.logoUrl === undefined ||
        (typeof account.logoUrl === "string" &&
          (!account.logoUrl.trim() || /^\/uploads\/images\/[0-9a-f-]{36}\.(?:jpg|png|webp|gif)$/i.test(account.logoUrl.trim()))))
    );
    const validChannels = Array.isArray(approvedChannels) &&
      approvedChannels.length <= 10 &&
      approvedChannels.every((channel) => hasText(channel) && channel.trim().length <= 120);

    if (!validAccounts || typeof instructions !== "string" || instructions.length > 1000 || !validChannels) {
      return res.status(400).json({ success: false, message: "Please provide valid bank, account, currency, instruction, and payment channel details" });
    }

    const normalizedAccounts = accounts.map((account) => ({
      bankName: account.bankName.trim(),
      accountName: account.accountName.trim(),
      accountNumber: account.accountNumber.trim(),
      currency: account.currency.trim().toUpperCase(),
      logoUrl: account.logoUrl?.trim() || "",
    }));
    const primaryAccount = normalizedAccounts[0];
    const data = {
      ...primaryAccount,
      accounts: normalizedAccounts,
      instructions: instructions.trim(),
      approvedChannels: approvedChannels.map((channel) => channel.trim()),
    };
    const giving = await Giving.findOneAndUpdate(
      { active: true },
      { $set: data, $setOnInsert: { active: true } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true, sort: { updatedAt: -1 } },
    );
    res.json({ success: true, data: normalizeGiving(giving) });
  } catch (error) { next(error); }
});

router.get("/engagement", (req, res, next) => {
  const permission = req.query.type === "prayer"
    ? "engagement"
    : req.query.type === "visitor"
      ? "visitors"
      : null;
  if (!permission) return res.status(400).json({ success: false, message: "Choose prayer or visitor submissions" });
  authorize(permission)(req, res, next);
}, async (req, res, next) => {
  try {
    res.json({ success: true, data: await Engagement.find({ type: req.query.type }).sort({ createdAt: -1 }) });
  } catch (error) { next(error); }
});
router.put("/engagement/:id", async (req, res, next) => {
  try {
    const item = await Engagement.findById(req.params.id).select("type").lean();
    if (!item) return res.status(404).json({ success: false, message: "Submission not found" });
    const permission = item.type === "prayer" ? "engagement" : item.type === "visitor" ? "visitors" : null;
    if (!permission) return res.status(403).json({ success: false, message: "You do not have permission for this action" });
    authorize(permission)(req, res, next);
  } catch (error) { next(error); }
}, activity("update", "engagement"), async (req, res, next) => {
  try {
    const item = await Engagement.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ success: false, message: "Submission not found" });
    res.json({ success: true, data: item });
  } catch (error) { next(error); }
});

router.get("/site-config", authorize("settings"), async (req, res, next) => {
  try {
    const setting = await Setting.findOne({ key: "site-config" }).lean();
    res.json({ success: true, data: normalizeSiteConfig(setting?.value) });
  } catch (error) { next(error); }
});

router.put("/site-config", authorize("settings"), activity("update", "settings"), async (req, res, next) => {
  try {
    const { contact, social } = req.body || {};
    const isText = (value, maxLength) =>
      typeof value === "string" && value.trim().length > 0 && value.trim().length <= maxLength;
    const validUrl = (value) => {
      if (value === "") return true;
      if (typeof value !== "string" || value.length > 500) return false;
      try {
        return ["http:", "https:"].includes(new URL(value).protocol);
      } catch {
        return false;
      }
    };
    if (
      !contact || !isText(contact.email, 254) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email.trim()) ||
      !Array.isArray(contact.phoneNumbers) || contact.phoneNumbers.length > 5 ||
      !contact.phoneNumbers.every((phone) => isText(phone, 40)) ||
      !social ||
      !["instagram", "facebook", "telegram"].every((key) => validUrl(social[key]))
    ) {
      return res.status(400).json({ success: false, message: "Please provide valid contact and social settings" });
    }

    const existing = await Setting.findOne({ key: "site-config" }).lean();
    const previousValue = existing?.value && typeof existing.value === "object" && !Array.isArray(existing.value)
      ? existing.value
      : {};
    const value = {
      ...previousValue,
      contact: {
        email: contact.email.trim(),
        phoneNumbers: contact.phoneNumbers.map((phone) => phone.trim()),
      },
      social: {
        instagram: social.instagram.trim(),
        facebook: social.facebook.trim(),
        telegram: social.telegram.trim(),
      },
    };
    const setting = await Setting.findOneAndUpdate(
      { key: "site-config" },
      { $set: { key: "site-config", value } },
      { upsert: true, new: true, runValidators: true },
    );
    res.json({ success: true, data: normalizeSiteConfig(setting.value) });
  } catch (error) { next(error); }
});

router.get("/admins", authorize("*"), async (req, res, next) => {
  try { res.json({ success: true, data: await Admin.find().sort({ name: 1 }) }); }
  catch (error) { next(error); }
});
router.post("/admins", authorize("*"), activity("create", "admins"), async (req, res, next) => {
  try {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return res.status(400).json({ success: false, message: "Provide administrator details" });
    }
    const { name, email, password, role } = req.body;
    const roles = ["super_admin", "media_admin"];
    if (typeof name !== "string" || !name.trim() || name.trim().length > 100 ||
      typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      typeof password !== "string" || password.length < 12 ||
      !roles.includes(role)) {
      return res.status(400).json({ success: false, message: "Provide a name, valid email, password of at least 12 characters, and valid role" });
    }
    const passwordHash = await bcrypt.hash(password, 12);
    const admin = await Admin.create({ name: name.trim(), email: email.trim().toLowerCase(), passwordHash, role });
    res.status(201).json({ success: true, data: { id: admin._id, name: admin.name, email: admin.email, role: admin.role } });
  } catch (error) { next(error); }
});

router.put("/admins/:id", authorize("*"), activity("update", "admins"), async (req, res, next) => {
  try {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return res.status(400).json({ success: false, message: "Provide administrator changes" });
    }
    const admin = await Admin.findById(req.params.id);
    if (!admin) return res.status(404).json({ success: false, message: "Administrator not found" });

    const roles = ["super_admin", "media_admin"];
    const updates = {};
    const { name, email, role, active, password } = req.body;

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim() || name.trim().length > 100) {
        return res.status(400).json({ success: false, message: "Name must be between 1 and 100 characters" });
      }
      updates.name = name.trim();
    }
    if (email !== undefined) {
      if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        return res.status(400).json({ success: false, message: "Provide a valid email address" });
      }
      updates.email = email.trim().toLowerCase();
    }
    if (role !== undefined) {
      if (!roles.includes(role)) return res.status(400).json({ success: false, message: "Invalid administrator role" });
      updates.role = role;
    }
    if (active !== undefined) {
      if (typeof active !== "boolean") return res.status(400).json({ success: false, message: "Active must be true or false" });
      updates.active = active;
    }
    if (password !== undefined && password !== "") {
      if (typeof password !== "string" || password.length < 12) {
        return res.status(400).json({ success: false, message: "Password must be at least 12 characters" });
      }
      updates.passwordHash = await bcrypt.hash(password, 12);
    }
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ success: false, message: "No administrator changes were provided" });
    }

    const nextRole = updates.role || admin.role;
    const nextActive = updates.active === undefined ? admin.active : updates.active;
    if (admin.role === "super_admin" && admin.active && (nextRole !== "super_admin" || !nextActive)) {
      const activeSuperAdmins = await Admin.countDocuments({ role: "super_admin", active: true });
      if (activeSuperAdmins <= 1) {
        return res.status(400).json({ success: false, message: "At least one active super admin must remain" });
      }
    }

    const updatedAdmin = await Admin.findByIdAndUpdate(req.params.id, { $set: updates }, { new: true, runValidators: true });
    res.json({
      success: true,
      data: { id: updatedAdmin._id, name: updatedAdmin.name, email: updatedAdmin.email, role: updatedAdmin.role, active: updatedAdmin.active },
    });
  } catch (error) { next(error); }
});

router.get("/activity", authorize("activity"), async (req, res, next) => {
  try { res.json({ success: true, data: await ActivityLog.find().populate("admin", "name email role").sort({ createdAt: -1 }).limit(200) }); }
  catch (error) { next(error); }
});

module.exports = router;
