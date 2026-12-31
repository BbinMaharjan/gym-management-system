const MembershipPlan = require('../models/MembershipPlan');
const Member = require('../models/Member');
const { pickFields } = require('../utils/helpers');

const PLAN_FIELDS = [
  'name',
  'durationInDays',
  'price',
  'description',
  'isActive',
  'isFeatured',
  'features',
];
const sanitizePlanBody = (body = {}) => pickFields(body, PLAN_FIELDS);

exports.getPlans = async (req, res, next) => {
  try {
    const plans = await MembershipPlan.find().sort({ price: 1 }).lean();
    res.json(plans);
  } catch (err) {
    next(err);
  }
};

exports.getPlan = async (req, res, next) => {
  try {
    const plan = await MembershipPlan.findById(req.params.id).lean();
    if (!plan) return res.status(404).json({ error: 'Plan not found' });
    res.json(plan);
  } catch (err) {
    next(err);
  }
};

exports.createPlan = async (req, res, next) => {
  try {
    const plan = await MembershipPlan.create(sanitizePlanBody(req.body));
    res.status(201).json(plan);
  } catch (err) {
    next(err);
  }
};

exports.updatePlan = async (req, res, next) => {
  try {
    const plan = await MembershipPlan.findByIdAndUpdate(
      req.params.id,
      sanitizePlanBody(req.body),
      { new: true, runValidators: true }
    );
    if (!plan) return res.status(404).json({ error: 'Plan not found' });
    res.json(plan);
  } catch (err) {
    next(err);
  }
};

exports.deletePlan = async (req, res, next) => {
  try {
    const inUse = await Member.exists({ membershipPlan: req.params.id });
    if (inUse) {
      return res.status(409).json({
        error: 'Plan is assigned to members. Deactivate it instead of deleting.',
      });
    }
    const plan = await MembershipPlan.findByIdAndDelete(req.params.id);
    if (!plan) return res.status(404).json({ error: 'Plan not found' });
    res.json({ message: 'Plan deleted' });
  } catch (err) {
    next(err);
  }
};
