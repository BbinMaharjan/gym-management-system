const Member = require('../models/Member');
const MembershipPlan = require('../models/MembershipPlan');
const Attendance = require('../models/Attendance');
const Payment = require('../models/Payment');
const { escapeRegex, isValidObjectId, pickFields } = require('../utils/helpers');
const { removeUploadedFile } = require('../utils/files');

const MEMBER_STATUSES = ['active', 'expired', 'frozen'];
const MEMBER_FIELDS = [
  'membershipNumber',
  'photo',
  'name',
  'email',
  'phone',
  'address',
  'dob',
  'gender',
  'bloodGroup',
  'shift',
  'emergencyContact',
  'membershipPlan',
  'planStartDate',
  'planExpiryDate',
  'status',
];

const sanitizeMemberBody = (body = {}) => {
  const data = pickFields(body, MEMBER_FIELDS);
  // Empty date strings from forms would trigger Mongoose CastErrors.
  ['dob', 'planStartDate', 'planExpiryDate'].forEach((field) => {
    if (data[field] === '' || data[field] === null) delete data[field];
  });
  if (data.membershipPlan === '') delete data.membershipPlan;
  if (data.emergencyContact && typeof data.emergencyContact === 'object') {
    data.emergencyContact = {
      name: typeof data.emergencyContact.name === 'string' ? data.emergencyContact.name.trim() : '',
      phone: typeof data.emergencyContact.phone === 'string' ? data.emergencyContact.phone.trim() : '',
    };
  }
  return data;
};

exports.getNextMembershipNumber = async (req, res, next) => {
  try {
    const last = await Member.findOne({ membershipNumber: { $exists: true, $ne: '' } })
      .sort({ createdAt: -1 })
      .select('membershipNumber')
      .lean();
    let nextNum = 1;
    if (last && last.membershipNumber) {
      const match = last.membershipNumber.match(/\d+$/);
      if (match) nextNum = parseInt(match[0], 10) + 1;
    }
    const padded = String(nextNum).padStart(4, '0');
    res.json({ membershipNumber: `GYM-${padded}` });
  } catch (err) {
    next(err);
  }
};

exports.getMembers = async (req, res, next) => {
  try {
    const { search, status, plan } = req.query;
    const filter = {};
    if (search) {
      const safeSearch = escapeRegex(String(search).slice(0, 100));
      filter.$or = [
        { name: { $regex: safeSearch, $options: 'i' } },
        { phone: { $regex: safeSearch, $options: 'i' } },
        { email: { $regex: safeSearch, $options: 'i' } },
      ];
    }
    if (status) {
      if (!MEMBER_STATUSES.includes(status)) {
        return res.status(400).json({ error: 'Invalid status filter' });
      }
      filter.status = status;
    }
    if (plan) {
      if (!isValidObjectId(plan)) {
        return res.status(400).json({ error: 'Invalid plan filter' });
      }
      filter.membershipPlan = plan;
    }

    const members = await Member.find(filter)
      .populate('membershipPlan', 'name durationInDays price')
      .sort({ createdAt: -1 })
      .lean();
    res.json(members);
  } catch (err) {
    next(err);
  }
};

exports.getMember = async (req, res, next) => {
  try {
    const member = await Member.findById(req.params.id)
      .populate('membershipPlan', 'name durationInDays price')
      .lean();
    if (!member) return res.status(404).json({ error: 'Member not found' });
    res.json(member);
  } catch (err) {
    next(err);
  }
};

exports.createMember = async (req, res, next) => {
  try {
    const data = sanitizeMemberBody(req.body);
    data.createdBy = req.user._id;
    if (req.file) {
      data.photo = `/uploads/members/${req.file.filename}`;
    }
    const member = await Member.create(data);
    res.status(201).json(member);
  } catch (err) {
    if (req.file) await removeUploadedFile(`/uploads/members/${req.file.filename}`);
    next(err);
  }
};

exports.updateMember = async (req, res, next) => {
  try {
    const existing = await Member.findById(req.params.id).select('photo');
    if (!existing) {
      if (req.file) await removeUploadedFile(`/uploads/members/${req.file.filename}`);
      return res.status(404).json({ error: 'Member not found' });
    }
    const data = sanitizeMemberBody(req.body);
    if (req.file) {
      data.photo = `/uploads/members/${req.file.filename}`;
    }
    const member = await Member.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    }).populate('membershipPlan', 'name durationInDays price');
    if (!member) {
      if (req.file) await removeUploadedFile(`/uploads/members/${req.file.filename}`);
      return res.status(404).json({ error: 'Member not found' });
    }
    if (req.file && existing.photo && existing.photo !== data.photo) {
      await removeUploadedFile(existing.photo);
    }
    res.json(member);
  } catch (err) {
    if (req.file) await removeUploadedFile(`/uploads/members/${req.file.filename}`);
    next(err);
  }
};

exports.deleteMember = async (req, res, next) => {
  try {
    const member = await Member.findByIdAndDelete(req.params.id);
    if (!member) return res.status(404).json({ error: 'Member not found' });
    await Promise.all([
      Attendance.deleteMany({ member: member._id }),
      Payment.deleteMany({ member: member._id }),
      removeUploadedFile(member.photo),
    ]);
    res.json({ message: 'Member deleted' });
  } catch (err) {
    next(err);
  }
};

exports.assignPlan = async (req, res, next) => {
  try {
    const { planId, startDate } = req.body || {};
    if (!isValidObjectId(planId)) {
      return res.status(400).json({ error: 'A valid membership plan is required' });
    }
    const member = await Member.findById(req.params.id);
    if (!member) return res.status(404).json({ error: 'Member not found' });

    const plan = await MembershipPlan.findById(planId);
    if (!plan) return res.status(404).json({ error: 'Plan not found' });

    const start = startDate ? new Date(startDate) : new Date();
    if (Number.isNaN(start.getTime())) {
      return res.status(400).json({ error: 'Invalid start date' });
    }
    const expiry = new Date(start);
    expiry.setDate(expiry.getDate() + plan.durationInDays);

    member.membershipPlan = plan._id;
    member.planStartDate = start;
    member.planExpiryDate = expiry;
    member.status = 'active';
    await member.save();

    res.json(await member.populate('membershipPlan', 'name durationInDays price'));
  } catch (err) {
    next(err);
  }
};
