const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");
const env = require("../config/env");

const rolePermissions = {
  super_admin: ["*"],
  media_admin: ["messages", "settings"],
  programme_admin: ["events", "announcements"],
  content_editor: ["settings", "giving", "locations", "announcements"],
  engagement_admin: ["engagement"],
};

async function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) return res.status(401).json({ success: false, message: "Authentication required" });

    const payload = jwt.verify(token, env.jwtSecret);
    const admin = await Admin.findById(payload.sub);
    if (!admin || !admin.active) return res.status(401).json({ success: false, message: "Account unavailable" });

    req.admin = admin;
    next();
  } catch {
    res.status(401).json({ success: false, message: "Invalid or expired session" });
  }
}

function authorize(resource) {
  return (req, res, next) => {
    const permissions = rolePermissions[req.admin.role] || [];
    if (!permissions.includes("*") && !permissions.includes(resource)) {
      return res.status(403).json({ success: false, message: "You do not have permission for this action" });
    }
    next();
  };
}

module.exports = { authenticate, authorize };
