// AI-powered descriptions for Career Compass features
const descriptions = {
  tech_news: 'Tech News: Stay updated with the latest technology trends and career opportunities.',
  assessment: 'Take our short assessment to discover careers that match your strengths.',
  emotion_analysis: 'Analyze your writing to discover emotional strengths and areas to emphasize in applications.',
  resume_analyzer: 'Advanced Resume Analyzer: Upload multiple resumes and get comprehensive AI-powered analysis including TF-IDF matching, skill gap identification, personalized improvement recommendations, multi-language support, interview preparation questions, and export options (CSV/PDF). Get detailed compatibility scores, matched/missing skills, and professional insights to optimize your job applications.'
};

async function getFeatureDescription(req, res) {
  const key = req.query.feature;
  const desc = descriptions[key] || '';
  res.json({ description: desc });
}

module.exports = { getFeatureDescription };