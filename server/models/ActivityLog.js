const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    action: { type: String, required: true },
    module: {
      type: String,
      enum: ['auth', 'task', 'attendance', 'report', 'ticket', 'leave', 'admin'],
      default: 'auth',
    },
    meta: { type: Object, default: {} },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

module.exports = mongoose.model('ActivityLog', activityLogSchema);
