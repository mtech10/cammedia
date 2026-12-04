const mongoose = require("mongoose");
const locationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  address: { type: String, required: true },
  schedule: { type: String, default: "" },
  phone: { type: String, default: "" },
  email: { type: String, default: "" },
  mapUrl: {
    type: String,
    default: "",
    validate: {
      validator: (value) => !value || /^https?:\/\/\S+$/i.test(value),
      message: "Directions URL must use HTTP or HTTPS",
    },
  },
  published: { type: Boolean, default: true },
}, { timestamps: true });
module.exports = mongoose.model("Location", locationSchema);
