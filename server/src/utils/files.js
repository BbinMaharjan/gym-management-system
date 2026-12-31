const fs = require('fs');
const path = require('path');
const env = require('../config/env');

/**
 * Deletes a file under the uploads directory given its public URL path
 * (e.g. /uploads/members/abc.png). Path traversal is rejected.
 */
const removeUploadedFile = async (publicPath) => {
  if (typeof publicPath !== 'string' || !publicPath.startsWith('/uploads/')) return;
  const uploadsRoot = path.resolve(env.uploadsDir);
  const relative = publicPath.replace(/^\/uploads\//, '');
  const fullPath = path.resolve(uploadsRoot, relative);
  if (!fullPath.startsWith(uploadsRoot + path.sep)) return;
  try {
    await fs.promises.unlink(fullPath);
  } catch {
    // File may already be missing — ignore cleanup failures.
  }
};

module.exports = { removeUploadedFile };
