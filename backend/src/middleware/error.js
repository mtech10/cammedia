function notFound(req, res) {
  res.status(404).json({ success: false, message: "API route not found" });
}

function errorHandler(err, req, res, next) {
  if (err?.name === "MulterError") {
    const tooLarge = err.code === "LIMIT_FILE_SIZE";
    return res.status(tooLarge ? 413 : 400).json({
      success: false,
      message: tooLarge
        ? "File exceeds the upload size limit"
        : "Invalid file upload",
    });
  }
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
