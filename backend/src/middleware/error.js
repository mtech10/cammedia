function notFound(req, res) {
  res.status(404).json({ success: false, message: "API route not found" });
}

function errorHandler(err, req, res, next) {
  if (err?.code === 11000) {
    return res.status(409).json({ success: false, message: "A record with that value already exists" });
  }
  if (err?.name === "ValidationError") {
    return res.status(400).json({ success: false, message: "Invalid form data" });
  }
  res.status(err.status || 500).json({
    success: false,
    message: err.publicMessage || "An unexpected server error occurred",
  });
}

module.exports = { notFound, errorHandler };
