const Sentiment = (() => {
  try {
    // optional dependency
    return require('sentiment');
  } catch (e) {
    return null;
  }
})();

// fallback lists if sentiment not installed
const positive = ['happy','excited','confident','motivated','enthusiastic','interested'];
const negative = ['sad','angry','nervous','afraid','anxious','frustrated'];

async function analyze(req, res) {
  try {
    const { text = '' } = req.body || {};
    if (!text || !text.trim()) return res.status(400).json({ error: 'Text is required' });

    if (Sentiment) {
      const s = new Sentiment();
      const r = s.analyze(text);
      return res.json({ source: 'sentiment', analysis: r });
    }

    // heuristic fallback
    const t = text.toLowerCase();
    const posHits = positive.filter(w => t.includes(w)).length;
    const negHits = negative.filter(w => t.includes(w)).length;
    const score = posHits - negHits;
    return res.json({ source: 'heuristic', analysis: { score, posHits, negHits, message: score >= 0 ? 'Overall positive' : 'Overall negative' } });
  } catch (err) {
    console.error('emotion.controller error', err);
    res.status(500).json({ error: 'Failed to analyze emotion' });
  }
}

module.exports = { analyze };