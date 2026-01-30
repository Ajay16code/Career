const express = require('express');
const router = express.Router();
const career = require('../controllers/career.controller');

router.get('/recommend', career.recommend);

module.exports = router;
