const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    progress: { type: Number, default: 0, min: 0, max: 100 },
    status: {
      type: String,
      enum: ['not_started', 'in_progress', 'completed', 'on_hold'],
      default: 'not_started',
    },
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    deadline: { type: Date },
    category: { type: String, default: 'General' },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

// Auto-set status based on progress
taskSchema.pre('save', function (next) {
  if (this.progress === 100) this.status = 'completed';
  else if (this.progress > 0) this.status = 'in_progress';
  else if (this.progress === 0 && this.status !== 'on_hold') this.status = 'not_started';
  next();
});

module.exports = mongoose.model('Task', taskSchema);
