const Announcement = require("../models/Announcement");

async function syncPublicationStatuses() {
  const now = new Date();
  await Announcement.updateMany(
    { status: { $in: ["published", "scheduled"] }, expiryDate: { $lte: now } },
    { $set: { status: "expired", featured: false } },
  );
  await Announcement.updateMany(
    {
      status: "scheduled",
      publicationStart: { $lte: now },
      $or: [{ expiryDate: null }, { expiryDate: { $gt: now } }],
    },
    { $set: { status: "published" } },
  );
}

module.exports = { syncPublicationStatuses };
