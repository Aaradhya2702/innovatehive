const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true }, // 'YYYY-MM-DD'
    completed: { type: String, required: true },
    workingOn: { type: String, required: true },
    blockers: { type: String, default: 'None' },
    planTomorrow: { type: String, required: true },
    mood: { type: String, enum: ['great', 'good', 'okay', 'stressed'], default: 'good' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Report', reportSchema);
