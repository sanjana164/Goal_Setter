const express = require('express');
const router = express.Router();
const { 
  getTeamGoals, updateTeamGoalStatus, 
  getTeamCheckIns, reviewTeamCheckIn, 
  getTeamMembers, createSharedGoal 
} = require('../controllers/teamController');
const { protect, authorize } = require('../middleware/authMiddleware');

// All routes require Manager or Admin role
router.use(protect);
router.use(authorize('Manager', 'Admin'));

router.route('/goals')
  .get(getTeamGoals)
  .put(updateTeamGoalStatus);

router.route('/checkins')
  .get(getTeamCheckIns)
  .put(reviewTeamCheckIn);

router.route('/shared-goals')
  .get(getTeamMembers)
  .post(createSharedGoal);

module.exports = router;
