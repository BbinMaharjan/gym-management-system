const Payment = require('../models/Payment');
const Member = require('../models/Member');
const MembershipPlan = require('../models/MembershipPlan');
const { isValidObjectId, pickFields } = require('../utils/helpers');

const PAYMENT_METHODS = ['cash', 'card', 'bank_transfer', 'other'];
const PAYMENT_FIELDS = ['amount', 'method', 'plan', 'paidOn', 'notes'];

const updateMemberPlan = async (memberId, planId, paidOn) => {
  if (!memberId || !planId) return;
  const plan = await MembershipPlan.findById(planId);
  if (!plan) return;
  const start = paidOn ? new Date(paidOn) : new Date();
  if (Number.isNaN(start.getTime())) return;
  const expiry = new Date(start);
  expiry.setDate(expiry.getDate() + plan.durationInDays);
  await Member.findByIdAndUpdate(memberId, {
    membershipPlan: planId,
    planStartDate: start,
    planExpiryDate: expiry,
    status: 'active',
  });
};

const sanitizePaymentBody = (body = {}) => {
  const data = pickFields(body, PAYMENT_FIELDS);
  if (body.planId !== undefined && data.plan === undefined) {
    data.plan = body.planId;
  }
  if (data.plan === '' || data.plan === null) delete data.plan;
  return data;
};

const validatePaymentInput = (data) => {
  if (data.amount !== undefined) {
    const amount = Number(data.amount);
    if (!Number.isFinite(amount) || amount < 0) {
      return 'Amount must be a non-negative number';
    }
    data.amount = amount;
  }
  if (data.method !== undefined && !PAYMENT_METHODS.includes(data.method)) {
    return 'Invalid payment method';
  }
  if (data.plan !== undefined && !isValidObjectId(data.plan)) {
    return 'Invalid membership plan';
  }
  if (data.paidOn !== undefined) {
    const date = new Date(data.paidOn);
    if (Number.isNaN(date.getTime())) return 'Invalid payment date';
    data.paidOn = date;
  }
  return null;
};

exports.getPayments = async (req, res, next) => {
  try {
    const { member, from, to } = req.query;
    const filter = {};
    if (member) {
      if (!isValidObjectId(member)) {
        return res.status(400).json({ error: 'Invalid member filter' });
      }
      filter.member = member;
    }
    if (from || to) {
      filter.paidOn = {};
      if (from) {
        const fromDate = new Date(from);
        if (Number.isNaN(fromDate.getTime())) {
          return res.status(400).json({ error: 'Invalid from date' });
        }
        filter.paidOn.$gte = fromDate;
      }
      if (to) {
        const endDate = new Date(to);
        if (Number.isNaN(endDate.getTime())) {
          return res.status(400).json({ error: 'Invalid to date' });
        }
        endDate.setHours(23, 59, 59, 999);
        filter.paidOn.$lte = endDate;
      }
    }

    const payments = await Payment.find(filter)
      .populate('member', 'name phone')
      .populate('plan', 'name')
      .sort({ paidOn: -1 })
      .lean();
    res.json(payments);
  } catch (err) {
    next(err);
  }
};

exports.getMemberPayments = async (req, res, next) => {
  try {
    const payments = await Payment.find({ member: req.params.id })
      .populate('plan', 'name')
      .sort({ paidOn: -1 })
      .lean();
    res.json(payments);
  } catch (err) {
    next(err);
  }
};

exports.createPayment = async (req, res, next) => {
  try {
    const data = sanitizePaymentBody(req.body);
    const validationError = validatePaymentInput(data);
    if (validationError) return res.status(400).json({ error: validationError });
    if (data.amount === undefined) {
      return res.status(400).json({ error: 'Amount is required' });
    }
    if (!data.method) {
      return res.status(400).json({ error: 'Payment method is required' });
    }

    const member = await Member.findById(req.params.id).select('_id');
    if (!member) return res.status(404).json({ error: 'Member not found' });
    if (data.plan) {
      const plan = await MembershipPlan.findById(data.plan).select('_id');
      if (!plan) return res.status(400).json({ error: 'Membership plan not found' });
    }

    const payment = await Payment.create({
      ...data,
      member: req.params.id,
      recordedBy: req.user._id,
    });
    await updateMemberPlan(payment.member, payment.plan, payment.paidOn);
    res.status(201).json(payment);
  } catch (err) {
    next(err);
  }
};

exports.updatePayment = async (req, res, next) => {
  try {
    const oldPayment = await Payment.findById(req.params.id);
    if (!oldPayment) return res.status(404).json({ error: 'Payment not found' });

    const updateData = sanitizePaymentBody(req.body);
    const validationError = validatePaymentInput(updateData);
    if (validationError) return res.status(400).json({ error: validationError });
    if (updateData.plan) {
      const plan = await MembershipPlan.findById(updateData.plan).select('_id');
      if (!plan) return res.status(400).json({ error: 'Membership plan not found' });
    }

    const payment = await Payment.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    })
      .populate('member', 'name phone')
      .populate('plan', 'name');
    if (!payment) return res.status(404).json({ error: 'Payment not found' });

    const oldPlanId = oldPayment.plan ? oldPayment.plan.toString() : '';
    const newPlanId = payment.plan ? payment.plan._id.toString() : '';
    const paidOnChanged =
      new Date(payment.paidOn).getTime() !== new Date(oldPayment.paidOn).getTime();
    if (payment.plan && payment.member && (newPlanId !== oldPlanId || paidOnChanged)) {
      await updateMemberPlan(payment.member._id, payment.plan._id, payment.paidOn);
    }

    res.json(payment);
  } catch (err) {
    next(err);
  }
};

exports.deletePayment = async (req, res, next) => {
  try {
    const payment = await Payment.findByIdAndDelete(req.params.id);
    if (!payment) return res.status(404).json({ error: 'Payment not found' });
    res.json({ message: 'Payment deleted' });
  } catch (err) {
    next(err);
  }
};
