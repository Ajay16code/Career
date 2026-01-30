import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useServices } from '../contexts/ServicesContext';
import Footer from '../components/Footer/Footer';
import '../styles/pages.css';

// parse questions from aptitude CSV rows
function parseQuestionsFromAptitude(rows) {
  if (!rows || !rows.length) return [];
  const questions = [];
  // If rows contain 'question' column
  if (rows[0].question) {
    rows.forEach((r, idx) => {
      const options = [];
      if (r.options) {
        r.options.split(/\||,/).forEach((o) => { if (o && o.trim()) options.push(o.trim()); });
      } else {
        ['option_a', 'option_b', 'option_c', 'option_d'].forEach((col) => {
          if (r[col]) options.push(r[col]);
        });
      }
      questions.push({
        id: r.id || idx,
        text: r.question || `Question ${idx + 1}`,
        skill: r.skill || r.dimension || '',
        options: options.length ? options : ['1','2','3','4','5']
      });
    });
    return questions;
  }

  // fallback treat each row as rating question
  rows.forEach((r, idx) => {
    questions.push({
      id: r.id || idx,
      text: r.question || r.skill || `Rate your ${r.skill || 'skill'} (1-5)`,
      skill: r.skill || '',
      options: ['1','2','3','4','5'],
    });
  });
  return questions;
}

export default function Assessment() {
  const { loadAptitude, loadCareers, loadInterests, recommendCareers } = useServices();
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [availableInterests, setAvailableInterests] = useState([]);
  const [selectedInterests, setSelectedInterests] = useState([]);
  const [recommendations, setRecommendations] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAll() {
      setLoading(true);
      try {
        const [apt, ints] = await Promise.all([loadAptitude(), loadInterests()]);
        const parsed = parseQuestionsFromAptitude(apt);
        setQuestions(parsed);
        const interestList = (ints || []).map((r) => (r.interest || r.name || r.tag || '').trim()).filter(Boolean);
        setAvailableInterests(Array.from(new Set(interestList)));
      } catch (err) {
        console.error('Error loading assessment data', err);
      } finally {
        setLoading(false);
      }
    }
    loadAll();
  }, [loadAptitude, loadInterests]);

  function handleAnswer(id, value) {
    setAnswers((p) => ({ ...p, [id]: value }));
  }
  function toggleInterest(item) {
    setSelectedInterests((p) => p.includes(item) ? p.filter(i => i !== item) : [...p, item]);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    // Build aptitudeScores: map question.skill -> numeric score
    const aptitudeScores = {};
    questions.forEach((q) => {
      const val = answers[q.id];
      const skillKey = (q.skill || q.text || '').toLowerCase().trim();
      if (!skillKey) return;
      const n = Number(val);
      if (!Number.isNaN(n)) aptitudeScores[skillKey] = (aptitudeScores[skillKey] || 0) + n;
      else aptitudeScores[skillKey] = (aptitudeScores[skillKey] || 0) + (val && String(val).toLowerCase() !== 'no' ? 1 : 0);
    });

    // Load careers and recommend
    const careers = await loadCareers();
    const recs = await recommendCareers({ aptitudeScores, selectedInterests }, careers);
    setRecommendations(recs.slice(0, 10));
    // scroll to recommendations
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (loading) return <div className="page-wrapper"><main className="container">Loading...</main></div>;

  return (
    <div className="page-wrapper">
      <main className="assessment-main container">
        <h1>Career Assessment</h1>
        <p>Answer the short questions below to help us assess your aptitudes. Pick interests on the right to improve recommendations.</p>

        <div className="assessment-grid">
          <form className="assessment-form" onSubmit={handleSubmit}>
            {questions.length === 0 && <p>No questions found in aptitude.csv — check the CSV format.</p>}
            {questions.map((q) => (
              <div key={q.id} className="question-card">
                <label className="question-text">{q.text}</label>
                <div className="question-options">
                  {q.options.map((opt) => (
                    <label key={opt} className="option">
                      <input
                        type="radio"
                        name={`q-${q.id}`}
                        value={opt}
                        checked={answers[q.id] === opt}
                        onChange={() => handleAnswer(q.id, opt)}
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}

            <div className="form-actions" style={{ marginTop: 16 }}>
              <button type="submit" className="btn btn-primary">Get Recommendations</button>
              <button type="button" className="btn btn-secondary" onClick={() => navigate('/')}>Back Home</button>
            </div>
          </form>

          <aside className="assessment-sidebar">
            <div className="card">
              <h3>Interests</h3>
              <p>Select your interests to improve recommendations</p>
              <div className="interest-list" style={{ marginTop: 8 }}>
                {availableInterests.map((i) => (
                  <button
                    key={i}
                    type="button"
                    className={`chip ${selectedInterests.includes(i) ? 'chip-selected' : ''}`}
                    onClick={() => toggleInterest(i)}
                  >
                    {i}
                  </button>
                ))}
              </div>
            </div>

            <div className="card" style={{ marginTop: 12 }}>
              <h3>How it works</h3>
              <p>We match your answers and interests to entries from careers.csv. Careers must include skill tags in "required_skills" and interest tags in "interest_tags".</p>
            </div>
          </aside>
        </div>

        {recommendations && (
          <section className="recommendations" style={{ marginTop: 28 }}>
            <h2>Top Matches</h2>
            <div className="results-grid">
              {recommendations.map((r) => (
                <div className="result-card" key={r.career}>
                  <h3>{r.career}</h3>
                  <p className="muted">{r.description}</p>
                  <div className="result-meta">
                    <span>Score: {r.score}%</span>
                    <span>Skill: {Math.round(r.skillScore * 100)}%</span>
                    <span>Interest: {Math.round(r.interestScore * 100)}%</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}