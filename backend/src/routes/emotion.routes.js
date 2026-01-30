const express = require('express');
const router = express.Router();
const emotionController = require('../controllers/emotion.controller');

// POST /api/emotion/analyze
router.post('/analyze', emotionController.analyze);

module.exports = router;