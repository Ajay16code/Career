const express = require('express');
const multer = require('multer');
const { analyzeResume, extractPDF, matchResumes, analyzeResumeMatch, exportAnalysisToCSV, exportAnalysisToPDF, generateInterviewQuestions } = require('../controllers/resume.controller');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

// Test endpoint
router.get('/test', (req, res) => {
  res.json({ message: 'Resume API is working', timestamp: new Date() });
});

// POST /api/resume/analyze - analyze resume text
router.post('/analyze', analyzeResume);

// POST /api/resume/extract-pdf - extract text from PDF
router.post('/extract-pdf', upload.single('file'), extractPDF);

// POST /api/resume/match - match resumes against job description (legacy)
router.post('/match', matchResumes);

// POST /api/resume/analyze-match - advanced AI-powered match analysis
router.post('/analyze-match', analyzeResumeMatch);

// POST /api/resume/export-csv - export analysis results to CSV
router.post('/export-csv', exportAnalysisToCSV);

// POST /api/resume/export-pdf - export analysis results to PDF
router.post('/export-pdf', exportAnalysisToPDF);

// POST /api/resume/interview-questions - generate interview preparation questions
router.post('/interview-questions', generateInterviewQuestions);

module.exports = router;
