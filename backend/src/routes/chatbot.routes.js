const express = require('express');
const router = express.Router();
const chatbotController = require('../controllers/chatbot.controller');

// POST /api/chatbot/response
router.post('/response', chatbotController.getChatbotResponse);

module.exports = router;