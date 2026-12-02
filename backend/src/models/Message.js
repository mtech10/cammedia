const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  preacher: { type: String, required: true, trim: true },
  description: { type: String, default: "" },
  preachedAt: { type: Date },
  coverUrl: { type: String, default: "" },
  audioUrl: { type: String, default: "" },
  featured: { type: Boolean, default: false },
  published: { type: Boolean, default: true },
  topic: { type: String, default: "" },
}, { timestamps: true });

messageSchema.index({ title: "text", preacher: "text", topic: "text" });
module.exports = mongoose.model("Message", messageSchema);
