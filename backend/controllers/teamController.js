const Goal = require('../models/Goal');
const User = require('../models/User');
const CheckIn = require('../models/CheckIn');

// @desc    Get team pending goals
// @route   GET /api/team/goals
// @access  Private (Manager/Admin)
const getTeamGoals = async (req, res) => {
  try {
    const teamMembers = await User.find({ managerId: req.user.userId });
    const teamMemberIds = teamMembers.map(member => member._id);

    const pendingGoals = await Goal.find({ 
      employeeId: { $in: teamMemberIds },
      status: 'Pending Approval' 
    }).populate('employeeId', 'name email');

    res.status(200).json(pendingGoals);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch team goals' });
  }
};

// @desc    Update team goal status
// @route   PUT /api/team/goals
// @access  Private (Manager/Admin)
const updateTeamGoalStatus = async (req, res) => {
  try {
    const { goalId, action, target, weightage } = req.body;

    if (!['Approved', 'Returned'].includes(action)) {
      return res.status(400).json({ error: 'Invalid action' });
    }

    const goal = await Goal.findById(goalId);
    
    if (!goal) {
      return res.status(404).json({ error: 'Goal not found' });
    }
    
    if (goal.status === 'Approved') {
      return res.status(403).json({ error: 'Cannot modify a goal after final approval lock' });
    }
    
    if (action === 'Approved') {
      if (target !== undefined) goal.target = target;
      if (weightage !== undefined) goal.weightage = weightage;
    }
    
    goal.status = action;
    await goal.save();
    
    res.status(200).json(goal);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update goal status' });
  }
};

// @desc    Get team check-ins
// @route   GET /api/team/checkins
// @access  Private (Manager/Admin)
const getTeamCheckIns = async (req, res) => {
  try {
    const quarter = req.query.quarter || 'Q1';
    
    const teamMembers = await User.find({ managerId: req.user.userId });
    const teamMemberIds = teamMembers.map(m => m._id);

    const checkIns = await CheckIn.find({ 
      employeeId: { $in: teamMemberIds },
      quarter 
    }).populate('goalId').populate('employeeId', 'name');

    res.status(200).json(checkIns);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch team check-ins' });
  }
};

// @desc    Review team check-in
// @route   PUT /api/team/checkins
// @access  Private (Manager/Admin)
const reviewTeamCheckIn = async (req, res) => {
  try {
    const { checkInId, managerComment } = req.body;

    const checkIn = await CheckIn.findByIdAndUpdate(
      checkInId, 
      { 
        managerComment,
        checkInStatus: 'Reviewed'
      }, 
      { new: true }
    ).populate('goalId').populate('employeeId', 'name');
    
    res.status(200).json(checkIn);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update check-in' });
  }
};

// @desc    Get direct reports
// @route   GET /api/team/shared-goals
// @access  Private (Manager/Admin)
const getTeamMembers = async (req, res) => {
  try {
    const teamMembers = await User.find({ managerId: req.user.userId }).select('name _id email');
    res.status(200).json(teamMembers);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch team members' });
  }
};

// @desc    Push shared goal to team
// @route   POST /api/team/shared-goals
// @access  Private (Manager/Admin)
const createSharedGoal = async (req, res) => {
  try {
    const { thrustArea, title, description, uom, target, employeeIds } = req.body;

    if (!title || !target || !employeeIds || employeeIds.length === 0) {
      return res.status(400).json({ error: 'Missing required fields or employees' });
    }

    const goalsToCreate = employeeIds.map(empId => ({
      employeeId: empId,
      thrustArea,
      title,
      description,
      uom,
      target: Number(target),
      weightage: 10,
      status: 'Draft',
      isSharedGoal: true,
      parentGoalId: null
    }));

    const result = await Goal.insertMany(goalsToCreate);

    res.status(201).json({ success: true, count: result.length });
  } catch (error) {
    console.error('Shared goal error:', error);
    res.status(500).json({ error: 'Failed to push shared goal' });
  }
};

module.exports = {
  getTeamGoals,
  updateTeamGoalStatus,
  getTeamCheckIns,
  reviewTeamCheckIn,
  getTeamMembers,
  createSharedGoal
};
