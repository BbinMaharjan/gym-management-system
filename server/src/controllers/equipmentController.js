const Equipment = require('../models/Equipment');
const { escapeRegex, pickFields } = require('../utils/helpers');

const EQUIPMENT_FIELDS = [
  'name',
  'category',
  'brand',
  'purchaseDate',
  'cost',
  'status',
  'lastServicedDate',
  'nextServiceDue',
  'notes',
];

const sanitizeEquipmentBody = (body = {}) => {
  const data = pickFields(body, EQUIPMENT_FIELDS);
  ['purchaseDate', 'lastServicedDate', 'nextServiceDue'].forEach((field) => {
    if (data[field] === '' || data[field] === null) delete data[field];
  });
  return data;
};

exports.getEquipment = async (req, res, next) => {
  try {
    const { search, status, category } = req.query;
    const filter = {};
    if (search) {
      const safeSearch = escapeRegex(String(search).slice(0, 100));
      filter.$or = [
        { name: { $regex: safeSearch, $options: 'i' } },
        { brand: { $regex: safeSearch, $options: 'i' } },
      ];
    }
    if (status) filter.status = status;
    if (category) filter.category = category;

    const items = await Equipment.find(filter).sort({ createdAt: -1 }).lean();
    res.json(items);
  } catch (err) {
    next(err);
  }
};

exports.getEquipmentItem = async (req, res, next) => {
  try {
    const item = await Equipment.findById(req.params.id).lean();
    if (!item) return res.status(404).json({ error: 'Equipment not found' });
    res.json(item);
  } catch (err) {
    next(err);
  }
};

exports.createEquipment = async (req, res, next) => {
  try {
    const item = await Equipment.create(sanitizeEquipmentBody(req.body));
    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
};

exports.updateEquipment = async (req, res, next) => {
  try {
    const item = await Equipment.findByIdAndUpdate(
      req.params.id,
      sanitizeEquipmentBody(req.body),
      { new: true, runValidators: true }
    );
    if (!item) return res.status(404).json({ error: 'Equipment not found' });
    res.json(item);
  } catch (err) {
    next(err);
  }
};

exports.deleteEquipment = async (req, res, next) => {
  try {
    const item = await Equipment.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ error: 'Equipment not found' });
    res.json({ message: 'Equipment deleted' });
  } catch (err) {
    next(err);
  }
};
