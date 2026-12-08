const { AppError } = require('../utils/app_error');
const { ERROR_CODES } = require('../config/constants');

const MAX_DEPTH = 8;

const hasNullByte = (value, depth = 0) => {
  if (typeof value === 'string') {
    return value.includes('\u0000');
  }
  if (value === null || typeof value !== 'object') {
    return false;
  }
  // Deeper structures are refused rather than left unchecked.
  if (depth > MAX_DEPTH) {
    return true;
  }
  return Object.keys(value).some((key) => key.includes('\u0000') || hasNullByte(value[key], depth + 1));
};

const urlHasNullByte = (url) => {
  try {
    return decodeURIComponent(url).includes('\u0000');
  } catch (err) {
    // A malformed escape elsewhere in the URL must not hide an encoded NUL.
    return /%00/i.test(url);
  }
};

/**
 * Rejects requests that carry NUL characters in the URL or in the body. SQLite cannot
 * store them inside text parameters, so they would otherwise end as server errors.
 * Place it after the body parsers (and after Multer on routes that accept forms).
 */
const rejectNullBytes = (req, res, next) => {
  if (urlHasNullByte(req.originalUrl) || hasNullByte(req.query) || hasNullByte(req.body)) {
    return next(new AppError(400, 'Request contains invalid characters', ERROR_CODES.VALIDATION_ERROR));
  }
  return next();
};

module.exports = {
  rejectNullBytes
};
