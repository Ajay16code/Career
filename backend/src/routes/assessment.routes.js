const express = require('express');
const router = express.Router();
const assessmentController = require('../controllers/assessment.controller');

// POST /api/assessment/recommend
// body: { aptitudeScores: { skill: number }, selectedInterests: [ 'web','data' ] }
router.post('/recommend', assessmentController.recommend);

// GET /api/assessment/questions
// params: ?num=10&categories=aptitude,logical
router.get('/questions', assessmentController.getQuestions);

// POST /api/assessment/evaluate
// body: { userId, answers: { qid: answer }, questions: [...] }
router.post('/evaluate', assessmentController.evaluate);

module.exports = router;