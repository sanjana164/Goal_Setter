const Goal = require('../models/Goal');

// @desc    Get user goals
// @route   GET /api/goals
// @access  Private
const getGoals = async (req, res) => {
  try {
    const goals = await Goal.find({ employeeId: req.user.userId }).sort({ createdAt: -1 });
    res.status(200).json(goals);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch goals' });
  }
};

// @desc    Create a goal
// @route   POST /api/goals
// @access  Private
const createGoal = async (req, res) => {
  try {
    if (req.user.role === 'Admin') {
      return res.status(403).json({ error: 'Admins cannot create personal goals' });
    }

    const { thrustArea, title, description, uom, target, weightage } = req.body;

    const currentGoals = await Goal.find({ employeeId: req.user.userId });
    
    if (currentGoals.length >= 8) {
      return res.status(400).json({ error: 'Maximum of 8 goals allowed' });
    }

    const newWeightage = Number(weightage);

    if (newWeightage < 10) {
      return res.status(400).json({ error: 'Minimum weightage per goal is 10%' });
    }

    const goal = await Goal.create({
      employeeId: req.user.userId,
      thrustArea,
      title,
      description,
      uom,
      target: Number(target),
      weightage: newWeightage,
      status: 'Draft'
    });

    res.status(201).json(goal);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create goal' });
  }
};

// @desc    Delete a goal
// @route   DELETE /api/goals/:id
// @access  Private
const deleteGoal = async (req, res) => {
  try {
    const { id } = req.params;

    const goal = await Goal.findById(id);
    if (!goal) {
      return res.status(404).json({ error: 'Goal not found' });
    }

    if (req.user.role === 'Admin') {
      await Goal.findByIdAndDelete(id);
      return res.status(200).json({ success: true });
    }

    if (goal.employeeId.toString() !== req.user.userId) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    if (goal.status === 'Approved') {
      return res.status(403).json({ error: 'Cannot delete approved goals' });
    }

    await Goal.findByIdAndDelete(id);
    res.status(200).json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete goal' });
  }
};

// @desc    Submit draft goals for approval
// @route   POST /api/goals/submit
// @access  Private
const submitGoals = async (req, res) => {
  try {
    const currentGoals = await Goal.find({ employeeId: req.user.userId, status: 'Draft' });
    
    if (currentGoals.length === 0) {
      return res.status(400).json({ error: 'No draft goals to submit' });
    }

    const totalWeightage = currentGoals.reduce((sum, g) => sum + g.weightage, 0);

    if (totalWeightage !== 100) {
      return res.status(400).json({ error: `Total weightage must be exactly 100%. Current total is ${totalWeightage}%` });
    }

    await Goal.updateMany(
      { employeeId: req.user.userId, status: 'Draft' },
      { $set: { status: 'Pending Approval' } }
    );

    res.status(200).json({ success: true, message: 'Goals submitted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to submit goals' });
  }
};

// @desc    Update goal weightage
// @route   PATCH /api/goals/:id/weightage
// @access  Private
const updateGoalWeightage = async (req, res) => {
  try {
    const { id } = req.params;
    const { weightage } = req.body;

    if (Number(weightage) < 10) {
      return res.status(400).json({ error: 'Minimum weightage is 10%' });
    }

    const goal = await Goal.findOneAndUpdate(
      { _id: id, employeeId: req.user.userId, status: 'Draft' },
      { weightage: Number(weightage) },
      { new: true }
    );

    if (!goal) {
      return res.status(404).json({ error: 'Goal not found or cannot be edited' });
    }

    res.status(200).json(goal);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update weightage' });
  }
};

module.exports = {
  getGoals,
  createGoal,
  deleteGoal,
  submitGoals,
  updateGoalWeightage
};
