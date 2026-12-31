const SiteSettings = require('../models/SiteSettings');
const Program = require('../models/Program');
const Trainer = require('../models/Trainer');
const GalleryItem = require('../models/GalleryItem');
const Testimonial = require('../models/Testimonial');
const Inquiry = require('../models/Inquiry');
const MembershipPlan = require('../models/MembershipPlan');
const { isValidObjectId, EMAIL_REGEX } = require('../utils/helpers');

const SYSTEM_FIELDS = ['_id', '__v', 'key', 'createdAt', 'updatedAt'];

const stripSystemFields = (body = {}) => {
  const data = { ...body };
  SYSTEM_FIELDS.forEach((field) => delete data[field]);
  return data;
};

const getSettingsDoc = async () => {
  let settings = await SiteSettings.findOne({ key: 'site' });
  if (!settings) {
    settings = await SiteSettings.create({ key: 'site' });
  }
  return settings;
};

const toPublicSettings = (doc) => {
  const obj = doc.toObject ? doc.toObject() : doc;
  return stripSystemFields(obj);
};

const slugify = (value = '') =>
  value
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);

const uniqueProgramSlug = async (base, excludeId) => {
  const root = slugify(base) || `program-${Date.now()}`;
  let slug = root;
  let counter = 2;
  // eslint-disable-next-line no-await-in-loop
  while (
    await Program.exists({
      slug,
      ...(excludeId ? { _id: { $ne: excludeId } } : {}),
    })
  ) {
    slug = `${root}-${counter}`;
    counter += 1;
  }
  return slug;
};

/* ------------------------------------------------------------------ */
/* Public website endpoints                                            */
/* ------------------------------------------------------------------ */

exports.getPublicSettings = async (req, res, next) => {
  try {
    const settings = await getSettingsDoc();
    res.json(toPublicSettings(settings));
  } catch (err) {
    next(err);
  }
};

exports.getPublicHome = async (req, res, next) => {
  try {
    const [settingsDoc, programs, plans, trainers, gallery, testimonials] =
      await Promise.all([
        getSettingsDoc(),
        Program.find({ isActive: true }).sort({ order: 1, createdAt: 1 }).lean(),
        MembershipPlan.find({ isActive: true }).sort({ price: 1 }).lean(),
        Trainer.find({ isActive: true }).sort({ order: 1, createdAt: 1 }).lean(),
        GalleryItem.find({ isActive: true })
          .sort({ order: 1, createdAt: 1 })
          .lean(),
        Testimonial.find({ isActive: true })
          .sort({ order: 1, createdAt: 1 })
          .lean(),
      ]);

    res.json({
      settings: toPublicSettings(settingsDoc),
      programs,
      plans,
      trainers,
      gallery,
      testimonials,
    });
  } catch (err) {
    next(err);
  }
};

exports.getPublicPrograms = async (req, res, next) => {
  try {
    const programs = await Program.find({ isActive: true })
      .sort({ order: 1, createdAt: 1 })
      .lean();
    res.json(programs);
  } catch (err) {
    next(err);
  }
};

exports.getPublicProgram = async (req, res, next) => {
  try {
    const { slug } = req.params;
    let program = await Program.findOne({ slug, isActive: true });
    if (!program && /^[a-fA-F0-9]{24}$/.test(slug)) {
      program = await Program.findOne({ _id: slug, isActive: true });
    }
    if (!program) {
      return res.status(404).json({ error: 'Program not found' });
    }
    res.json(program);
  } catch (err) {
    next(err);
  }
};

exports.getPublicPlans = async (req, res, next) => {
  try {
    const plans = await MembershipPlan.find({ isActive: true })
      .sort({ price: 1 })
      .lean();
    res.json(plans);
  } catch (err) {
    next(err);
  }
};

exports.getPublicTrainers = async (req, res, next) => {
  try {
    const trainers = await Trainer.find({ isActive: true })
      .sort({ order: 1, createdAt: 1 })
      .lean();
    res.json(trainers);
  } catch (err) {
    next(err);
  }
};

exports.getPublicGallery = async (req, res, next) => {
  try {
    const items = await GalleryItem.find({ isActive: true })
      .sort({ order: 1, createdAt: 1 })
      .lean();
    res.json(items);
  } catch (err) {
    next(err);
  }
};

exports.getPublicTestimonials = async (req, res, next) => {
  try {
    const testimonials = await Testimonial.find({ isActive: true })
      .sort({ order: 1, createdAt: 1 })
      .lean();
    res.json(testimonials);
  } catch (err) {
    next(err);
  }
};

exports.createInquiry = async (req, res, next) => {
  try {
    const {
      type = 'contact',
      name,
      email,
      phone,
      subject,
      plan,
      message,
    } = req.body;

    if (!['contact', 'membership'].includes(type)) {
      return res.status(400).json({ error: 'Invalid inquiry type' });
    }

    const trimmedName = typeof name === 'string' ? name.trim() : '';
    const trimmedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const trimmedPhone = typeof phone === 'string' ? phone.trim() : '';
    const trimmedSubject = typeof subject === 'string' ? subject.trim() : '';
    const trimmedMessage = typeof message === 'string' ? message.trim() : '';

    if (!trimmedName) {
      return res.status(400).json({ error: 'Full name is required' });
    }
    if (trimmedName.length > 120) {
      return res.status(400).json({ error: 'Name is too long' });
    }
    if (!trimmedEmail || trimmedEmail.length > 254 || !EMAIL_REGEX.test(trimmedEmail)) {
      return res.status(400).json({ error: 'A valid email is required' });
    }
    if (!trimmedPhone) {
      return res.status(400).json({ error: 'Phone number is required' });
    }
    if (trimmedPhone.length > 40) {
      return res.status(400).json({ error: 'Phone number is too long' });
    }
    if (!trimmedMessage) {
      return res.status(400).json({ error: 'Message is required' });
    }
    if (trimmedMessage.length > 5000) {
      return res.status(400).json({ error: 'Message is too long' });
    }

    if (type === 'contact' && !trimmedSubject) {
      return res.status(400).json({ error: 'Subject is required' });
    }
    if (trimmedSubject.length > 150) {
      return res.status(400).json({ error: 'Subject is too long' });
    }

    let planId = null;
    if (type === 'membership') {
      if (!plan) {
        return res.status(400).json({ error: 'Please select a membership plan' });
      }
      if (!isValidObjectId(plan)) {
        return res.status(400).json({ error: 'Selected membership plan not found' });
      }
      const existingPlan = await MembershipPlan.findOne({ _id: plan, isActive: true }).select(
        '_id'
      );
      if (!existingPlan) {
        return res.status(400).json({ error: 'Selected membership plan not found' });
      }
      planId = existingPlan._id;
    }

    const inquiry = await Inquiry.create({
      type,
      name: trimmedName,
      email: trimmedEmail,
      phone: trimmedPhone,
      subject: type === 'contact' ? trimmedSubject : '',
      plan: planId,
      message: trimmedMessage,
    });

    res.status(201).json({
      message: 'Thank you! Your inquiry has been submitted.',
      id: inquiry._id,
    });
  } catch (err) {
    next(err);
  }
};

/* ------------------------------------------------------------------ */
/* Admin website management                                            */
/* ------------------------------------------------------------------ */

exports.getAdminSettings = async (req, res, next) => {
  try {
    const settings = await getSettingsDoc();
    res.json(toPublicSettings(settings));
  } catch (err) {
    next(err);
  }
};

exports.updateSettings = async (req, res, next) => {
  try {
    const data = stripSystemFields(req.body);
    const settings = await SiteSettings.findOneAndUpdate(
      { key: 'site' },
      { $set: data },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );
    res.json(toPublicSettings(settings));
  } catch (err) {
    next(err);
  }
};

exports.getAdminPrograms = async (req, res, next) => {
  try {
    const programs = await Program.find().sort({ order: 1, createdAt: 1 });
    res.json(programs);
  } catch (err) {
    next(err);
  }
};

exports.createProgram = async (req, res, next) => {
  try {
    const data = stripSystemFields(req.body);
    data.slug = await uniqueProgramSlug(data.slug || data.name);
    const program = await Program.create(data);
    res.status(201).json(program);
  } catch (err) {
    next(err);
  }
};

exports.updateProgram = async (req, res, next) => {
  try {
    const data = stripSystemFields(req.body);
    const existing = await Program.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Program not found' });
    }
    const slugSource = data.slug || data.name || existing.slug;
    if (data.slug !== undefined || data.name !== undefined) {
      data.slug = await uniqueProgramSlug(slugSource, existing._id);
    }
    const program = await Program.findByIdAndUpdate(existing._id, data, {
      new: true,
      runValidators: true,
    });
    res.json(program);
  } catch (err) {
    next(err);
  }
};

exports.deleteProgram = async (req, res, next) => {
  try {
    const program = await Program.findByIdAndDelete(req.params.id);
    if (!program) {
      return res.status(404).json({ error: 'Program not found' });
    }
    res.json({ message: 'Program deleted' });
  } catch (err) {
    next(err);
  }
};

const buildCrud = (Model, label) => ({
  list: async (req, res, next) => {
    try {
      const items = await Model.find().sort({ order: 1, createdAt: 1 });
      res.json(items);
    } catch (err) {
      next(err);
    }
  },
  create: async (req, res, next) => {
    try {
      const item = await Model.create(stripSystemFields(req.body));
      res.status(201).json(item);
    } catch (err) {
      next(err);
    }
  },
  update: async (req, res, next) => {
    try {
      const item = await Model.findByIdAndUpdate(
        req.params.id,
        stripSystemFields(req.body),
        { new: true, runValidators: true }
      );
      if (!item) {
        return res.status(404).json({ error: `${label} not found` });
      }
      res.json(item);
    } catch (err) {
      next(err);
    }
  },
  remove: async (req, res, next) => {
    try {
      const item = await Model.findByIdAndDelete(req.params.id);
      if (!item) {
        return res.status(404).json({ error: `${label} not found` });
      }
      res.json({ message: `${label} deleted` });
    } catch (err) {
      next(err);
    }
  },
});

const trainerCrud = buildCrud(Trainer, 'Trainer');
exports.getAdminTrainers = trainerCrud.list;
exports.createTrainer = trainerCrud.create;
exports.updateTrainer = trainerCrud.update;
exports.deleteTrainer = trainerCrud.remove;

const galleryCrud = buildCrud(GalleryItem, 'Gallery item');
exports.getAdminGallery = galleryCrud.list;
exports.createGalleryItem = galleryCrud.create;
exports.updateGalleryItem = galleryCrud.update;
exports.deleteGalleryItem = galleryCrud.remove;

const testimonialCrud = buildCrud(Testimonial, 'Testimonial');
exports.getAdminTestimonials = testimonialCrud.list;
exports.createTestimonial = testimonialCrud.create;
exports.updateTestimonial = testimonialCrud.update;
exports.deleteTestimonial = testimonialCrud.remove;

exports.getAdminInquiries = async (req, res, next) => {
  try {
    const { status, type } = req.query;
    const filter = {};
    if (status) {
      if (!['new', 'handled'].includes(status)) {
        return res.status(400).json({ error: 'Invalid status filter' });
      }
      filter.status = status;
    }
    if (type) {
      if (!['contact', 'membership'].includes(type)) {
        return res.status(400).json({ error: 'Invalid type filter' });
      }
      filter.type = type;
    }
    const inquiries = await Inquiry.find(filter)
      .populate('plan', 'name price durationInDays')
      .sort({ createdAt: -1 })
      .lean();
    res.json(inquiries);
  } catch (err) {
    next(err);
  }
};

exports.updateInquiryStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['new', 'handled'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    const inquiry = await Inquiry.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('plan', 'name price durationInDays');
    if (!inquiry) {
      return res.status(404).json({ error: 'Inquiry not found' });
    }
    res.json(inquiry);
  } catch (err) {
    next(err);
  }
};

exports.deleteInquiry = async (req, res, next) => {
  try {
    const inquiry = await Inquiry.findByIdAndDelete(req.params.id);
    if (!inquiry) {
      return res.status(404).json({ error: 'Inquiry not found' });
    }
    res.json({ message: 'Inquiry deleted' });
  } catch (err) {
    next(err);
  }
};

exports.uploadWebsiteImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Image file is required' });
    }
    res.status(201).json({ url: `/uploads/website/${req.file.filename}` });
  } catch (err) {
    next(err);
  }
};
