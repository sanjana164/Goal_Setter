const User = require('../models/User');
const Goal = require('../models/Goal');
const CheckIn = require('../models/CheckIn');

const getAdminStats = async (req, res) => {
  try {
    const users = await User.find().select('-password').populate('managerId', 'name');
    const totalGoals = await Goal.countDocuments();
    const approvedGoals = await Goal.countDocuments({ status: 'Approved' });
    const totalCheckIns = await CheckIn.countDocuments();
    const reviewedCheckIns = await CheckIn.countDocuments({ checkInStatus: 'Reviewed' });

    res.status(200).json({
      users,
      stats: { 
        totalUsers: users.length, 
        totalGoals, 
        approvedGoals, 
        totalCheckIns, 
        reviewedCheckIns 
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch admin stats' });
  }
};

module.exports = { getAdminStats };
