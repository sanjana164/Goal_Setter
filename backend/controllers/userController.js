const User = require('../models/User');

const getManagers = async (req, res) => {
  try {
    const managers = await User.find({ role: { $in: ['Manager', 'Admin'] } }).select('name _id');
    res.status(200).json(managers);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch managers' });
  }
};

module.exports = { getManagers };
