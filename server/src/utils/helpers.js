const mongoose = require('mongoose');

const escapeRegex = (value = '') =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const isValidObjectId = (value) =>
  typeof value === 'string' && mongoose.Types.ObjectId.isValid(value) && /^[a-fA-F0-9]{24}$/.test(value);

const isNonEmptyString = (value) => typeof value === 'string' && value.trim().length > 0;

const pickFields = (source = {}, allowed = []) => {
  const result = {};
  for (const field of allowed) {
    if (Object.prototype.hasOwnProperty.call(source, field)) {
      result[field] = source[field];
    }
  }
  return result;
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

module.exports = {
  escapeRegex,
  isValidObjectId,
  isNonEmptyString,
  pickFields,
  EMAIL_REGEX,
};
