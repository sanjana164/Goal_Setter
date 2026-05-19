const express = require('express');
const router = express.Router();
const { getManagers } = require('../controllers/userController');

router.get('/managers', getManagers);

module.exports = router;
