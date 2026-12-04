const mongoose = require("mongoose");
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
  published: { type: Boolean, default: true },
}, { timestamps: true });
module.exports = mongoose.model("Event", eventSchema);
