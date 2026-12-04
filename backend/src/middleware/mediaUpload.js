const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const multer = require("multer");

const uploadDirectory = path.resolve(__dirname, "../../uploads");
const allowedTypes = {
  image: {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/gif": "gif",
  },
  "event-thumbnail": {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/gif": "gif",
  },
  "giving-logo": {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/gif": "gif",
  },
  "site-flyer": {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/gif": "gif",
  },
  audio: {
    "audio/mpeg": "mp3",
    "audio/mp4": "m4a",
    "audio/x-m4a": "m4a",
    "audio/wav": "wav",
    "audio/x-wav": "wav",
    "audio/wave": "wav",
    "audio/ogg": "ogg",
  },
};

function uploadMedia(req, res, next) {
  const { kind } = req.params;
  if (!Object.prototype.hasOwnProperty.call(allowedTypes, kind)) {
    const error = new Error("Unsupported media type");
    error.status = 400;
    error.publicMessage = "Choose an image or audio file.";
    return next(error);
  }

  const isImage = kind === "image" || kind === "event-thumbnail" || kind === "giving-logo" || kind === "site-flyer";
  const directoryName = isImage ? "images" : "audio";
  const storage = multer.diskStorage({
    destination(req, file, callback) {
      const directory = path.join(uploadDirectory, directoryName);
      fs.mkdir(directory, { recursive: true }, (error) => callback(error, directory));
    },
    filename(req, file, callback) {
      callback(null, `${crypto.randomUUID()}.${allowedTypes[kind][file.mimetype]}`);
    },
  });
  const upload = multer({
    storage,
    limits: { fileSize: isImage ? 8 * 1024 * 1024 : 100 * 1024 * 1024 },
    fileFilter(req, file, callback) {
      if (!Object.prototype.hasOwnProperty.call(allowedTypes[kind], file.mimetype)) {
        const error = new Error(isImage
          ? "Upload a JPEG, PNG, WebP, or GIF image."
          : "Upload an MP3, M4A, WAV, or OGG audio file.");
        error.status = 415;
        error.publicMessage = error.message;
        return callback(error);
      }
      callback(null, true);
    },
  }).single("file");

  upload(req, res, (error) => {
    if (error) return next(error);
    next();
  });
}

module.exports = { uploadMedia };
