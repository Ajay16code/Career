const express = require('express');
const router = express.Router();
const descriptionController = require('../controllers/description.controller');

// GET /api/descriptions/feature?feature=key
router.get('/feature', descriptionController.getFeatureDescription);

module.exports = router;