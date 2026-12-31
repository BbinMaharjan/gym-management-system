const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const env = require('../config/env');

const uploadDir = path.join(env.uploadsDir, 'website');
try {
  fs.mkdirSync(uploadDir, { recursive: true });
} catch {
  // Directory may not be writable at boot (e.g. serverless); created lazily.
}

// SVG is intentionally excluded: serving user-uploaded SVG from the API origin
// enables stored XSS.
const ALLOWED = {
  '.jpg': ['image/jpeg'],
  '.jpeg': ['image/jpeg'],
  '.png': ['image/png'],
  '.webp': ['image/webp'],
  '.gif': ['image/gif'],
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    try {
      fs.mkdirSync(uploadDir, { recursive: true });
    } catch {
      // Let multer surface a write error if the directory cannot be created.
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${crypto.randomUUID()}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  const mimes = ALLOWED[ext];
  if (mimes && mimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    const error = new Error('Only image files (jpg, png, webp, gif) are allowed');
    error.statusCode = 400;
    cb(error);
  }
};

const websiteUpload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 8 * 1024 * 1024, files: 1 },
});

module.exports = websiteUpload;
