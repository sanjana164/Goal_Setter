const mongoose = require('mongoose');

const GoalSchema = new mongoose.Schema({
  employeeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  thrustArea: {
    type: String,
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
  },
  uom: {
    type: String,
    enum: ['Numeric', '%', 'Timeline', 'Zero'],
    required: true,
  },
  target: {
    type: Number, // Use number for %, numeric, zero. For timeline, we might use a separate date field or store timestamp here.
    required: true,
  },
  timelineTarget: {
    type: Date, // If UoM is Timeline
  },
  weightage: {
    type: Number,
    required: true,
    min: 10,
  },
  status: {
    type: String,
    enum: ['Draft', 'Pending Approval', 'Approved', 'Returned'],
    default: 'Draft',
  },
  isSharedGoal: {
    type: Boolean,
    default: false,
  },
  parentGoalId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Goal',
    default: null,
  }
}, { timestamps: true });

module.exports = mongoose.models.Goal || mongoose.model('Goal', GoalSchema);
