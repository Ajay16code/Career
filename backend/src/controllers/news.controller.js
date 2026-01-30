const newsService = require('../services/news.service');

async function getNews(req, res) {
  const cat = (req.params.cat || 'tech').toLowerCase();
  try {
    const articles = await newsService.fetchNews(cat);
    res.json({ articles });
  } catch (err) {
    console.error('news.controller error', err);
    res.status(500).json({ error: err.message || 'Failed to fetch news' });
  }
}

module.exports = { getNews };