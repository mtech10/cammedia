const mongoose = require("mongoose");

const isStoredMediaPath = (value, directory, extensions) =>
  new RegExp(`^/uploads/${directory}/[0-9a-f-]{36}\\.${extensions}$`, "i").test(value);

const messageSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  preacher: { type: String, required: true, trim: true },
  description: { type: String, default: "" },
  preachedAt: { type: Date },
  coverUrl: {
    type: String,
    default: "",
    validate: {
      validator: (value) => !value ||
        /^https:\/\/\S+$/i.test(value) ||
        isStoredMediaPath(value, "images", "jpg|png|webp|gif"),
      message: "Flyer must be an HTTPS URL or an uploaded image",
    },
  },
  audioUrl: {
    type: String,
    default: "",
    validate: {
      validator: (value) => {
        if (!value) return true;
        if (isStoredMediaPath(value, "audio", "mp3|m4a|wav|ogg")) return true;
        if (!/^https:\/\/\S+$/i.test(value)) return false;
        try {
          const hostname = new URL(value).hostname.replace(/^www\./, "").toLowerCase();
          return hostname !== "t.me" && hostname !== "telegram.me";
        } catch {
          return false;
        }
      },
      message: "Audio must be an HTTPS audio URL or an uploaded audio file; Telegram links cannot be played as audio",
    },
  },
  featured: { type: Boolean, default: false },
  published: { type: Boolean, default: true },
  topic: { type: String, default: "" },
}, { timestamps: true });

messageSchema.index({ title: "text", preacher: "text", topic: "text" });
module.exports = mongoose.model("Message", messageSchema);
