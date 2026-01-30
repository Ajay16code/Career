const express = require('express');
const router = express.Router();
const newsController = require('../controllers/news.controller');

// GET /api/news/:cat   cat = tech | ai | careers
router.get('/:cat', newsController.getNews);

module.exports = router;