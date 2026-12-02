const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");
const env = require("../config/env");
const { authenticate } = require("../middleware/auth");

const router = express.Router();

router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const admin = await Admin.findOne({ email: email?.toLowerCase() }).select("+passwordHash");
    if (!admin || !admin.active || !(await bcrypt.compare(password || "", admin.passwordHash))) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }
    const token = jwt.sign({ sub: admin._id.toString(), role: admin.role }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
    res.json({ success: true, data: { token, admin: { id: admin._id, name: admin.name, email: admin.email, role: admin.role } } });
  } catch (error) { next(error); }
});

router.get("/me", authenticate, (req, res) => {
  res.json({ success: true, data: { id: req.admin._id, name: req.admin.name, email: req.admin.email, role: req.admin.role } });
});

module.exports = router;
