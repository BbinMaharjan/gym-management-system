const mongoose = require('mongoose');

const trainerSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Trainer name is required'], trim: true },
    specialization: { type: String, trim: true, default: '' },
    experience: { type: String, trim: true, default: '' },
    bio: { type: String, trim: true, default: '' },
    image: { type: String, trim: true, default: '' },
    socialLinks: {
      facebook: { type: String, trim: true, default: '' },
      instagram: { type: String, trim: true, default: '' },
      twitter: { type: String, trim: true, default: '' },
      linkedin: { type: String, trim: true, default: '' },
    },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Trainer', trainerSchema);
