const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { uuidv4 } = require('../utils/uuid');
const env = require('../config/env');
const { AppError } = require('../utils/app_error');
const { ERROR_CODES, MAX_UPLOAD_BYTES, UPLOAD_URL_PREFIXES } = require('../config/constants');

// The stored extension is derived from the (allow-listed) MIME type rather than
// from the client-supplied file name, so an upload can never be saved as, say, .html.
const ALLOWED_IMAGE_EXTENSIONS = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp'
};

// Text fields accompanying a file are small; bounding them keeps a single request
// from making the server parse thousands of parts.
const MAX_FIELD_BYTES = 64 * 1024;

const fileFilter = (req, file, cb) => {
  if (ALLOWED_IMAGE_EXTENSIONS[file.mimetype]) {
    cb(null, true);
  } else {
    cb(new AppError(400, 'Invalid file format. Only JPEG, PNG, and WebP images are allowed.', ERROR_CODES.VALIDATION_ERROR), false);
  }
};

/**
 * Builds a Multer instance that stores single image uploads in `directory`.
 * @param {string} directory Folder (relative to the working directory) for the files.
 * @param {number} maxFields Text fields allowed next to the file.
 */
const createImageUpload = (directory, maxFields) => {
  const uploadDir = path.resolve(process.cwd(), directory);
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
      cb(null, `${uuidv4()}${ALLOWED_IMAGE_EXTENSIONS[file.mimetype]}`);
    }
  });

  return multer({
    storage,
    fileFilter,
    limits: {
      fileSize: MAX_UPLOAD_BYTES,
      files: 1,
      fields: maxFields,
      fieldSize: MAX_FIELD_BYTES,
      parts: maxFields + 1
    }
  });
};

// Images submitted for recognition: no fields are needed besides the file.
const upload = createImageUpload(env.UPLOAD_DIR, 5);

// Reference pictures attached to catalog entries, sent together with the rock's data.
const rockImageUpload = createImageUpload(env.SPECIMEN_UPLOAD_DIR, 60);

// Leading bytes of each accepted format; the declared MIME type alone is client-controlled.
const IMAGE_SIGNATURES = {
  '.jpg': (head) => head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff,
  '.png': (head) => head.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  '.webp': (head) => head.toString('ascii', 0, 4) === 'RIFF' && head.toString('ascii', 8, 12) === 'WEBP'
};

const readHead = async (filePath, length) => {
  const handle = await fs.promises.open(filePath, 'r');
  try {
    const { buffer, bytesRead } = await handle.read(Buffer.alloc(length), 0, length, 0);
    return buffer.subarray(0, bytesRead);
  } finally {
    await handle.close();
  }
};

/**
 * Rejects an uploaded file whose content is not the image format it was declared as.
 * Runs right after Multer; the error handler deletes the stored file.
 */
const verifyImageSignature = async (req, res, next) => {
  if (!req.file) {
    return next();
  }
  try {
    const head = await readHead(req.file.path, 12);
    const matches = IMAGE_SIGNATURES[ALLOWED_IMAGE_EXTENSIONS[req.file.mimetype]];
    if (!matches || head.length < 12 || !matches(head)) {
      return next(new AppError(400, 'Invalid file format. Only JPEG, PNG, and WebP images are allowed.', ERROR_CODES.VALIDATION_ERROR));
    }
    return next();
  } catch (error) {
    return next(error);
  }
};

/**
 * Exposes an uploaded catalog picture to the body validation as the rock's image,
 * so a rock can be described either with an image URL or with an image file.
 */
const attachUploadedRockImage = (req, res, next) => {
  if (req.file) {
    const url = `${UPLOAD_URL_PREFIXES.SPECIMENS}/${req.file.filename}`;
    req.body.full_image_url = url;
    if (!req.body.thumbnail_url) {
      req.body.thumbnail_url = url;
    }
  }
  next();
};

module.exports = {
  upload,
  rockImageUpload,
  attachUploadedRockImage,
  verifyImageSignature
};
