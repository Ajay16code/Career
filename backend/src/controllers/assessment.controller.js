const path = require('path');
const dataService = require('../services/data.service');
const recommendService = require('../services/recommend.service');
const { spawn } = require('child_process'); // To call Python script

/*
  POST /api/assessment/recommend
  Request body:
    { aptitudeScores: { skillName: number }, selectedInterests: ['web','frontend'] }
  Response:
    { recommendations: [ { career, description, score, skillScore, interestScore, raw } ] }
*/

async function recommend(req, res) {
  try {
    const { aptitudeScores = {}, selectedInterests = [] } = req.body || {};

    // load careers from data folder (backend/data/careers.csv)
    const careers = await dataService.loadCSV(path.join(__dirname, '..', '..', 'data', 'careers.csv'));
    const results = await recommendService.recommendCareers({ aptitudeScores, selectedInterests }, careers);
    res.json({ recommendations: results });
  } catch (err) {
    console.error('assessment.controller.recommend error', err);
    res.status(500).json({ error: err.message || 'Failed to compute recommendations' });
  }
}

/*
  GET /api/assessment/questions
  Query params: num=10, categories=aptitude,logical
  Response: { questions: [ { id, text, options: [A,B,C,D], answer, category } ] }
*/
async function getQuestions(req, res) {
  try {
    const { num = 10, categories = 'aptitude,logical' } = req.query;
    const cats = categories.split(',').map(c => c.trim());
    const allQuestions = [];

    for (const cat of cats) {
      let filePath;
      if (cat === 'aptitude') filePath = path.join(__dirname, '..', '..', '..', 'ml', 'data', 'aptitude.csv');
      else if (cat === 'logical') filePath = path.join(__dirname, '..', '..', '..', 'ml', 'data', 'logical_reasoning_questions.csv');
      // Add cse if available

      if (filePath) {
        const data = await dataService.loadCSV(filePath, ';');
        const questions = data.map((row, idx) => {
          const options = [row['Option A'] || row.option_a, row['Option B'] || row.option_b, row['Option C'] || row.option_c, row['Option D'] || row.option_d];
          const answerLetter = (row.Answer || row.answer || '').toUpperCase();
          let correctAnswer = '';
          if (answerLetter === 'A') correctAnswer = options[0];
          else if (answerLetter === 'B') correctAnswer = options[1];
          else if (answerLetter === 'C') correctAnswer = options[2];
          else if (answerLetter === 'D') correctAnswer = options[3];
          return {
            id: `${cat}_${idx}`,
            text: row.Question || row.question,
            options: options,
            answer: correctAnswer,
            category: cat
          };
        });
        allQuestions.push(...questions);
      }
    }

    // Shuffle and select num
    const shuffled = allQuestions.sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, parseInt(num));

    res.json({ questions: selected });
  } catch (err) {
    console.error('assessment.controller.getQuestions error', err);
    res.status(500).json({ error: err.message || 'Failed to load questions' });
  }
}

/*
  POST /api/assessment/evaluate
  Request body: { userId, answers: { qid: answer }, questions: [...] }
  Response: { score, skills: { category: count }, suggestions: { interests: [...], skills: [...] } }
*/
async function evaluate(req, res) {
  try {
    const { userId, answers = {}, questions = [] } = req.body || {};

    let score = 0;
    const skills = {};
    questions.forEach(q => {
      if (answers[q.id] === q.answer) {
        score += 1;
        skills[q.category] = (skills[q.category] || 0) + 1;
      }
    });

    // Use ML to predict interests/skills
    // For now, simple logic; integrate model later
    const interests = Object.keys(skills).map(cat => `${cat} related`);
    const weakSkills = Object.keys(skills).filter(cat => skills[cat] < 2);

    // Update profile (placeholder, use database)
    // Assume user model exists
    if (userId !== 'test') {
      const User = require('../models/User');
      await User.findByIdAndUpdate(userId, {
        assessmentScore: score,
        skills: skills,
        interests: interests,
        lastAssessment: new Date()
      });
    }

    // Generate detailed suggestions based on skills
    const detailedSuggestions = {};
    Object.keys(skills).forEach(skill => {
      if (skill === 'aptitude') {
        detailedSuggestions[skill] = {
          upgrade: 'Improve mathematical and logical reasoning skills',
          learn: 'Algebra, Geometry, Data Interpretation',
          courses: [
            {
              name: 'Mathematics for Data Science',
              platform: 'Coursera',
              link: 'https://www.coursera.org/learn/mathematics-for-data-science',
              details: 'Comprehensive math foundation for data science'
            },
            {
              name: 'Quantitative Aptitude for Competitive Exams',
              platform: 'YouTube',
              link: 'https://www.youtube.com/playlist?list=PLV8vIYTIdSnZJGpHfT6jGyyQp0QHnKtM',
              details: 'Video tutorials for aptitude improvement'
            }
          ]
        };
      } else if (skill === 'logical_reasoning') {
        detailedSuggestions[skill] = {
          upgrade: 'Enhance pattern recognition and analytical thinking',
          learn: 'Critical Thinking, Problem Solving, Pattern Analysis',
          courses: [
            {
              name: 'Critical Thinking and Problem Solving',
              platform: 'Coursera',
              link: 'https://www.coursera.org/learn/critical-thinking-problem-solving',
              details: 'Develop logical reasoning skills'
            },
            {
              name: 'Logical Reasoning Tutorials',
              platform: 'YouTube',
              link: 'https://www.youtube.com/playlist?list=PL6A5F1B5E8F5C8D4A',
              details: 'Step-by-step logical reasoning videos'
            }
          ]
        };
      }
      // Add more skills as needed
    });

    // Trending AI courses if AI-related
    const trendingAI = score > 5 ? [
      {
        name: 'Machine Learning by Andrew Ng',
        platform: 'Coursera',
        link: 'https://www.coursera.org/learn/machine-learning',
        details: 'Most popular ML course'
      },
      {
        name: 'Deep Learning Specialization',
        platform: 'Coursera',
        link: 'https://www.coursera.org/specializations/deep-learning',
        details: 'Advanced deep learning techniques'
      },
      {
        name: 'AI For Everyone',
        platform: 'Coursera',
        link: 'https://www.coursera.org/learn/ai-for-everyone',
        details: 'AI fundamentals for beginners'
      },
      {
        name: 'Latest AI Trends 2024',
        platform: 'YouTube',
        link: 'https://www.youtube.com/results?search_query=ai+trends+2024',
        details: 'Trending AI tutorials and news'
      }
    ] : [];

    res.json({
      score,
      skills,
      suggestions: {
        interests,
        skillsToImprove: weakSkills,
        detailed: detailedSuggestions,
        trendingAI
      }
    });
  } catch (err) {
    console.error('assessment.controller.evaluate error', err);
    res.status(500).json({ error: err.message || 'Failed to evaluate' });
  }
}

module.exports = { recommend, getQuestions, evaluate };