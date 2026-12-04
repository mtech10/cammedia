const mongoose = require("mongoose");

function isUploadedThumbnail(value) {
  return /^\/uploads\/images\/[0-9a-f-]{36}\.(?:jpg|png|webp|gif)$/i.test(value);
}

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, default: "" },
  startsAt: { type: Date, required: true },
  endsAt: { type: Date },
  location: { type: String, default: "" },
  livestreamUrl: {
    type: String,
    trim: true,
    default: "",
    validate: {
      validator: (value) => !value || /^https?:\/\/(?:www\.)?(?:youtube\.com|youtu\.be)\//i.test(value),
      message: "Livestream URL must be a YouTube link",
    },
  },
  telegramLiveUrl: {
    type: String,
    trim: true,
    default: "",
    validate: {
      validator: (value) => !value || /^https?:\/\/(?:www\.)?(?:t\.me|telegram\.me)\//i.test(value),
      message: "Telegram livestream URL must be a Telegram link",
    },
  },
  thumbnailUrl: {
    type: String,
    trim: true,
    default: "",
    validate: {
      validator: (value) => !value || /^https:\/\/\S+$/i.test(value) || isUploadedThumbnail(value),
      message: "Thumbnail must be an HTTPS URL or an uploaded image",
    },
  },
  published: { type: Boolean, default: true },
}, { timestamps: true });
module.exports = mongoose.model("Event", eventSchema);
