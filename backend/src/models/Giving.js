const mongoose = require("mongoose");
const defaults = require("../config/givingDefaults");

function isUploadedLogo(value) {
  return /^\/uploads\/images\/[0-9a-f-]{36}\.(?:jpg|png|webp|gif)$/i.test(
    value,
  );
}

const accountSchema = new mongoose.Schema(
  {
    bankName: { type: String, required: true, trim: true, maxlength: 120 },
    accountName: { type: String, required: true, trim: true, maxlength: 120 },
    accountNumber: { type: String, required: true, trim: true, maxlength: 50 },
    currency: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      minlength: 3,
      maxlength: 3,
    },
    logoUrl: {
      type: String,
      trim: true,
      default: "",
      validate: {
        validator: (value) => !value || isUploadedLogo(value),
        message: "Bank logo must be an uploaded image",
      },
    },
  },
  { _id: false },
);

accountSchema
  .path("currency")
  .validate(
    (value) => /^[A-Z]{3}$/.test(value),
    "Currency must be a three-letter code",
  );

const givingSchema = new mongoose.Schema(
  {
    bankName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
      default: defaults.bankName,
    },
    accountName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
      default: defaults.accountName,
    },
    accountNumber: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50,
      default: defaults.accountNumber,
    },
    currency: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      minlength: 3,
      maxlength: 3,
      default: defaults.currency,
    },
    accounts: { type: [accountSchema], default: [] },
    instructions: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: defaults.instructions,
    },

    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

givingSchema
  .path("currency")
  .validate(
    (value) => /^[A-Z]{3}$/.test(value),
    "Currency must be a three-letter code",
  );

module.exports = mongoose.model("Giving", givingSchema);
