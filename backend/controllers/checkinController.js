const CheckIn = require('../models/CheckIn');
const Goal = require('../models/Goal');

// @desc    Get user check-ins for a quarter
// @route   GET /api/checkins?quarter=Q1
// @access  Private
const getCheckIns = async (req, res) => {
  try {
    const quarter = req.query.quarter || 'Q1';

    const goals = await Goal.find({ employeeId: req.user.userId, status: 'Approved' });
    const goalIds = goals.map(g => g._id);

    const checkIns = await CheckIn.find({ 
      employeeId: req.user.userId, 
      goalId: { $in: goalIds },
      quarter 
    }).populate('goalId');

    res.status(200).json({ checkIns, goals });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch check-ins' });
  }
};

// @desc    Create or update a check-in
// @route   POST /api/checkins
// @access  Private
const submitCheckIn = async (req, res) => {
  try {
    const { goalId, quarter, actualAchievement, progressStatus } = req.body;

    const goal = await Goal.findById(goalId);
    if (!goal || goal.employeeId.toString() !== req.user.userId) {
      return res.status(400).json({ error: 'Invalid goal' });
    }

    const checkIn = await CheckIn.findOneAndUpdate(
      { goalId, employeeId: req.user.userId, quarter },
      { 
        actualAchievement: Number(actualAchievement), 
        progressStatus,
        checkInStatus: 'Submitted'
      },
      { new: true, upsert: true }
    );

    res.status(200).json(checkIn);
  } catch (error) {
    res.status(500).json({ error: 'Failed to save check-in' });
  }
};

module.exports = {
  getCheckIns,
  submitCheckIn
};
