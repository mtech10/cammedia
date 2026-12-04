const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const Admin = require("../models/Admin");
const Giving = require("../models/Giving");
const givingDefaults = require("../config/givingDefaults");
const env = require("../config/env");
const { connectDatabase } = require("../config/db");

function getAdminCredentials() {
  const name = process.env.SEED_ADMIN_NAME?.trim();
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;

  if (!name || !email || !password) {
    throw new Error("Set SEED_ADMIN_NAME, SEED_ADMIN_EMAIL, and SEED_ADMIN_PASSWORD before seeding");
  }
  if (password.length < 12) {
    throw new Error("SEED_ADMIN_PASSWORD must be at least 12 characters long");
  }

  return { name, email, password };
}

async function seed() {
  const credentials = getAdminCredentials();
  await connectDatabase(env.mongoUri);

  try {
    const existingAdmin = await Admin.findOne({ email: credentials.email });
    if (existingAdmin) {
      if (existingAdmin.role !== "super_admin" || !existingAdmin.active) {
        throw new Error(`An inactive or non-super-admin account already uses ${credentials.email}; no changes were made`);
      }
      console.log(`Super admin ${credentials.email} already exists; left unchanged`);
    } else {
      const passwordHash = await bcrypt.hash(credentials.password, 12);
      await Admin.create({
        name: credentials.name,
        email: credentials.email,
        passwordHash,
        role: "super_admin",
        active: true,
      });
      console.log(`Created super admin ${credentials.email}`);
    }

    if (await Giving.countDocuments() === 0) {
      await Giving.create({
        ...givingDefaults,
        approvedChannels: [...givingDefaults.approvedChannels],
      });
      console.log("Created the default giving settings");
    } else {
      console.log("Giving records already exist; left unchanged");
    }

    console.log("No default Setting records are defined, so the settings collection was left empty.");
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch((error) => {
  console.error("Seeding failed:", error.message);
  process.exitCode = 1;
});
