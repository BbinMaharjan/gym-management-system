const MaintenanceLog = require('../models/MaintenanceLog');
const Equipment = require('../models/Equipment');
const { pickFields } = require('../utils/helpers');

const MAINTENANCE_FIELDS = ['date', 'description', 'cost', 'performedBy'];

exports.getEquipmentMaintenanceLogs = async (req, res, next) => {
  try {
    const logs = await MaintenanceLog.find({ equipment: req.params.id })
      .sort({ date: -1 })
      .lean();
    res.json(logs);
  } catch (err) {
    next(err);
  }
};

exports.createMaintenanceLog = async (req, res, next) => {
  try {
    const equipment = await Equipment.findById(req.params.id).select('_id');
    if (!equipment) return res.status(404).json({ error: 'Equipment not found' });

    const data = pickFields(req.body, MAINTENANCE_FIELDS);
    if (data.date === '' || data.date === null) delete data.date;
    if (data.date !== undefined) {
      const date = new Date(data.date);
      if (Number.isNaN(date.getTime())) {
        return res.status(400).json({ error: 'Invalid maintenance date' });
      }
      data.date = date;
    }
    if (data.cost !== undefined) {
      const cost = Number(data.cost);
      if (!Number.isFinite(cost) || cost < 0) {
        return res.status(400).json({ error: 'Cost must be a non-negative number' });
      }
      data.cost = cost;
    }

    const log = await MaintenanceLog.create({
      ...data,
      equipment: req.params.id,
    });

    await Equipment.findByIdAndUpdate(req.params.id, {
      lastServicedDate: log.date,
      status: 'maintenance',
    });

    res.status(201).json(log);
  } catch (err) {
    next(err);
  }
};
