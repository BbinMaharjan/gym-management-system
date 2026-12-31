const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema(
  {
    member: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Member',
      required: true,
    },
    checkInTime: {
      type: Date,
      default: Date.now,
    },
    checkOutTime: {
      type: Date,
    },
  },
  { timestamps: true }
);

attendanceSchema.index({ member: 1, checkInTime: -1 });
attendanceSchema.index({ checkInTime: -1 });
attendanceSchema.index({ member: 1, checkOutTime: 1 });

module.exports = mongoose.model('Attendance', attendanceSchema);
