const express = require("express");
const Announcement = require("../models/Announcement");
const { migrateLegacyAnnouncement } = require("../utils/announcementMigration");
const { syncPublicationStatuses } = require("../utils/announcementStatus");

const router = express.Router();

function publicAnnouncementQuery(now) {
  return {
    status: "published",
    $and: [
      { $or: [{ publicationStart: null }, { publicationStart: { $lte: now } }] },
      { $or: [{ expiryDate: null }, { expiryDate: { $gt: now } }] },
    ],
  };
}

router.get("/announcements", async (req, res, next) => {
  try {
    await migrateLegacyAnnouncement();
    await syncPublicationStatuses();
    const announcements = await Announcement.find(publicAnnouncementQuery(new Date()))
      .select("-createdBy -legacyKey -category -callToAction")
      .sort({ featured: -1, publicationStart: 1, createdAt: 1 })
      .lean();
    res.json({ success: true, data: announcements });
  } catch (error) { next(error); }
});

module.exports = router;
