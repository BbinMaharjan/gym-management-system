const mongoose = require('mongoose');

const statSchema = new mongoose.Schema(
  {
    label: { type: String, trim: true, default: '' },
    value: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const highlightSchema = new mongoose.Schema(
  {
    icon: { type: String, trim: true, default: 'dumbbell' },
    title: { type: String, trim: true, default: '' },
    description: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const openingHourSchema = new mongoose.Schema(
  {
    days: { type: String, trim: true, default: '' },
    hours: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const siteSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'site', unique: true },
    gymName: { type: String, trim: true, default: 'Gym Manager' },
    logo: { type: String, trim: true, default: '' },
    favicon: { type: String, trim: true, default: '' },
    brandColors: {
      primary: { type: String, trim: true, default: '#C6FF00' },
      background: { type: String, trim: true, default: '#101110' },
    },
    seo: {
      title: { type: String, trim: true, default: '' },
      description: { type: String, trim: true, default: '' },
      keywords: { type: String, trim: true, default: '' },
      ogImage: { type: String, trim: true, default: '' },
    },
    contact: {
      phone: { type: String, trim: true, default: '' },
      email: { type: String, trim: true, default: '' },
      address: { type: String, trim: true, default: '' },
      mapEmbedUrl: { type: String, trim: true, default: '' },
    },
    openingHours: { type: [openingHourSchema], default: [] },
    socialLinks: {
      facebook: { type: String, trim: true, default: '' },
      instagram: { type: String, trim: true, default: '' },
      twitter: { type: String, trim: true, default: '' },
      youtube: { type: String, trim: true, default: '' },
      linkedin: { type: String, trim: true, default: '' },
      tiktok: { type: String, trim: true, default: '' },
    },
    footer: {
      description: { type: String, trim: true, default: '' },
      copyright: { type: String, trim: true, default: '' },
    },
    banner: {
      eyebrow: { type: String, trim: true, default: '' },
      heading: { type: String, trim: true, default: '' },
      subtitle: { type: String, trim: true, default: '' },
      description: { type: String, trim: true, default: '' },
      primaryCtaText: { type: String, trim: true, default: '' },
      primaryCtaUrl: { type: String, trim: true, default: '/membership' },
      secondaryCtaText: { type: String, trim: true, default: '' },
      secondaryCtaUrl: { type: String, trim: true, default: '/programs' },
      image: { type: String, trim: true, default: '' },
    },
    about: {
      eyebrow: { type: String, trim: true, default: '' },
      heading: { type: String, trim: true, default: '' },
      description: { type: String, trim: true, default: '' },
      mission: { type: String, trim: true, default: '' },
      vision: { type: String, trim: true, default: '' },
      image: { type: String, trim: true, default: '' },
      secondaryImage: { type: String, trim: true, default: '' },
      ctaText: { type: String, trim: true, default: '' },
      ctaUrl: { type: String, trim: true, default: '/about' },
      stats: { type: [statSchema], default: [] },
    },
    whyChooseUs: {
      heading: { type: String, trim: true, default: '' },
      subtitle: { type: String, trim: true, default: '' },
      items: { type: [highlightSchema], default: [] },
    },
    finalCta: {
      heading: { type: String, trim: true, default: '' },
      description: { type: String, trim: true, default: '' },
      primaryCtaText: { type: String, trim: true, default: '' },
      primaryCtaUrl: { type: String, trim: true, default: '/membership' },
      secondaryCtaText: { type: String, trim: true, default: '' },
      secondaryCtaUrl: { type: String, trim: true, default: '/contact' },
      backgroundImage: { type: String, trim: true, default: '' },
    },
    sections: {
      about: { type: Boolean, default: true },
      programs: { type: Boolean, default: true },
      membership: { type: Boolean, default: true },
      trainers: { type: Boolean, default: true },
      whyChooseUs: { type: Boolean, default: true },
      gallery: { type: Boolean, default: true },
      testimonials: { type: Boolean, default: true },
      finalCta: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SiteSettings', siteSettingsSchema);
