const ActivityLog = require("../models/ActivityLog");

function activity(action, resource) {
  return (req, res, next) => {
    res.on("finish", () => {
      if (res.statusCode >= 200 && res.statusCode < 300 && req.admin) {
        ActivityLog.create({
          admin: req.admin._id,
          action,
          resource,
          resourceId: req.params.id,
          ipAddress: req.ip,
          metadata: { method: req.method, path: req.originalUrl },
        }).catch(() => {});
      }
    });
    next();
  };
}
module.exports = activity;
