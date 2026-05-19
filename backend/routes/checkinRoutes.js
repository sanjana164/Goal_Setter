const express = require('express');
const router = express.Router();
const { getCheckIns, submitCheckIn } = require('../controllers/checkinController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, getCheckIns)
  .post(protect, submitCheckIn);

module.exports = router;
