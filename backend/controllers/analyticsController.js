const User = require('../models/User');
const Goal = require('../models/Goal');
const CheckIn = require('../models/CheckIn');

const getAnalytics = async (req, res) => {
  try {
    let employeeIds = [];

    if (req.user.role === 'Admin') {
      const allUsers = await User.find({});
      employeeIds = allUsers.map(u => u._id);
    } else if (req.user.role === 'Manager') {
      const teamMembers = await User.find({ managerId: req.user.userId });
      employeeIds = teamMembers.map(u => u._id);
    } else {
      employeeIds = [req.user.userId];
    }

    const goals = await Goal.find({ employeeId: { $in: employeeIds } }).populate('employeeId', 'name department');
    const goalIds = goals.map(g => g._id);
    const checkins = await CheckIn.find({ goalId: { $in: goalIds } });

    let completedGoals = 0;
    let notStarted = 0;
    let onTrack = 0;

    goals.forEach(goal => {
      const goalCheckins = checkins.filter(c => c.goalId.toString() === goal._id.toString());
      if (goalCheckins.length === 0) {
        notStarted++;
      } else {
        const latestCheckin = goalCheckins.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
        if (latestCheckin.progressStatus === 'Completed') completedGoals++;
        else if (latestCheckin.progressStatus === 'Not Started') notStarted++;
        else onTrack++;
      }
    });

    const quarterly = { Q1: 0, Q2: 0, Q3: 0, Q4: 0 };
    checkins.forEach(c => {
      if (quarterly[c.quarter] !== undefined && c.checkInStatus === 'Reviewed') {
        quarterly[c.quarter]++;
      }
    });

    const departmentPerformance = {};
    goals.forEach(g => {
      const dept = g.employeeId?.department || 'General';
      if (!departmentPerformance[dept]) departmentPerformance[dept] = 0;
      if (g.status === 'Approved') departmentPerformance[dept]++;
    });

    const sharedGoalsCount = goals.filter(g => g.isSharedGoal).length;

    res.status(200).json({
      role: req.user.role,
      distribution: { completed: completedGoals, onTrack, notStarted },
      completionRate: goals.length ? Math.round((completedGoals / goals.length) * 100) : 0,
      quarterly: [quarterly.Q1, quarterly.Q2, quarterly.Q3, quarterly.Q4],
      departmentPerformance,
      totalGoals: goals.length,
      sharedGoalsCount
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
};

module.exports = { getAnalytics };
