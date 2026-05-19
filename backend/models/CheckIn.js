const mongoose = require('mongoose');

const CheckInSchema = new mongoose.Schema({
  goalId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Goal',
    required: true,
  },
  employeeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  quarter: {
    type: String,
    enum: ['Q1', 'Q2', 'Q3', 'Q4'],
    required: true,
  },
  actualAchievement: {
    type: Number,
  },
  actualTimeline: {
    type: Date,
  },
  progressStatus: {
    type: String,
    enum: ['Not Started', 'On Track', 'Completed'],
    required: true,
  },
  managerComment: {
    type: String,
    default: '',
  },
  checkInStatus: {
    type: String,
    enum: ['Draft', 'Submitted', 'Reviewed'],
    default: 'Draft',
  }
}, { timestamps: true });

module.exports = mongoose.models.CheckIn || mongoose.model('CheckIn', CheckInSchema);
