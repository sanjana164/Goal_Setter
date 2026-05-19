const express = require('express');
const router = express.Router();
const { getGoals, createGoal, deleteGoal, submitGoals, updateGoalWeightage } = require('../controllers/goalController');
const { protect } = require('../middleware/authMiddleware');

router.post('/submit', protect, submitGoals);

router.route('/')
  .get(protect, getGoals)
  .post(protect, createGoal);

router.route('/:id')
  .delete(protect, deleteGoal);

router.patch('/:id/weightage', protect, updateGoalWeightage);

module.exports = router;
