const Announcement = require("../models/Announcement");
const Setting = require("../models/Setting");

const LEGACY_KEY = "site-config";

function validDate(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

async function migrateLegacyAnnouncement() {
  const setting = await Setting.findOne({ key: LEGACY_KEY }).lean();
  const config = setting?.value;
  if (!config || config.legacyAnnouncementMigrated || !config.announcement) return;

  const legacy = config.announcement;
  if (
    typeof legacy.title !== "string" ||
    !legacy.title.trim() ||
    typeof legacy.message !== "string" ||
    !legacy.message.trim()
  ) {
    return;
  }

  const now = new Date();
  const publicationStart = validDate(legacy.startsAt);
  const expiryDate = validDate(legacy.endsAt);
  const enabled = legacy.enabled === true;
  let status = "draft";
  if (enabled && expiryDate && expiryDate <= now) status = "expired";
  else if (enabled && publicationStart && publicationStart > now) status = "scheduled";
  else if (enabled) status = "published";

  const legacyAnnouncement = {
    title: legacy.title.trim().slice(0, 120),
    description: legacy.message.trim().slice(0, 5000),
    flyerImage: typeof legacy.imageUrl === "string" ? legacy.imageUrl : "",
    displayType: legacy.displayMode === "flyer" ? "popup" : "banner",
    publicationStart,
    expiryDate,
    displayFrequency: "session",
    status,
    legacyKey: LEGACY_KEY,
  };

  try {
    await Announcement.findOneAndUpdate(
      { legacyKey: LEGACY_KEY },
      { $setOnInsert: legacyAnnouncement },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
    );
  } catch (error) {
    if (error.code !== 11000) throw error;
    await Announcement.findOne({ legacyKey: LEGACY_KEY });
  }

  await Setting.updateOne(
    { key: LEGACY_KEY },
    { $set: { "value.legacyAnnouncementMigrated": true } },
  );
}

module.exports = { migrateLegacyAnnouncement };
