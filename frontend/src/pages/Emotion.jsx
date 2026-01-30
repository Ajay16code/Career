import React, { useState } from 'react';
import Footer from '../components/Footer/Footer';
import '../styles/pages.css';

// Optional: install sentiment for local fallback
// npm install sentiment
let Sentiment;
try {
  // only require if available
  // eslint-disable-next-line global-require
  Sentiment = require('sentiment');
} catch (e) {
  Sentiment = null;
}

export default function Emotion() {
  const [text, setText] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  async function analyze() {
    setLoading(true);
    setResult(null);

    // Try backend first (if you have /api/emotion)
    try {
      const resp = await fetch('/api/emotion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      if (resp.ok) {
        const json = await resp.json();
        setResult({ source: 'server', analysis: json });
        setLoading(false);
        return;
      }
    } catch (err) {
      // server not available — fallback below
      // console.warn('Emotion server not available', err);
    }

    // Fallback: simple sentiment analysis if sentiment lib is installed
    if (Sentiment) {
      const s = new Sentiment();
      const analysis = s.analyze(text);
      setResult({ source: 'local', analysis });
    } else {
      // Heuristic fallback: count positive / negative words
      const positive = ['happy', 'excited', 'confident', 'interested', 'motivated', 'enthusiastic'];
      const negative = ['sad', 'angry', 'nervous', 'afraid', 'anxious', 'frustrated'];
      const t = text.toLowerCase();
      const posHits = positive.filter((w) => t.includes(w)).length;
      const negHits = negative.filter((w) => t.includes(w)).length;
      const score = posHits - negHits;
      setResult({
        source: 'heuristic',
        analysis: { score, posHits, negHits, message: score >= 0 ? 'Overall positive tone' : 'Overall negative tone' },
      });
    }

    setLoading(false);
  }

  return (
    <div className="page-wrapper">
      <main className="emotion-main container">
        <h1>Emotion Analysis</h1>
        <p>Paste a paragraph about your goals, feelings about work, or a resume summary. We’ll analyze emotional tone and highlight strengths you can emphasize in applications.</p>

        <div className="emotion-card">
          <textarea
            placeholder="Type or paste text to analyze..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={8}
            className="textarea"
          />
          <div className="emotion-actions">
            <button className="btn btn-primary" onClick={analyze} disabled={!text || loading}>
              {loading ? 'Analyzing...' : 'Analyze'}
            </button>
            <button className="btn btn-secondary" onClick={() => { setText(''); setResult(null); }}>Clear</button>
          </div>

          {result && (
            <div className="analysis-result card">
              <h3>Analysis ({result.source})</h3>
              <pre style={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify(result.analysis, null, 2)}</pre>
              <div className="analysis-interpretation">
                {result.analysis && result.analysis.score !== undefined && (
                  <p>
                    Interpreted score: {result.analysis.score >= 0 ? 'Positive' : 'Negative'} ({result.analysis.score})
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}