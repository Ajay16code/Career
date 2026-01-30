import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useServices } from '../contexts/ServicesContext';
import Footer from '../components/Footer/Footer';
import '../styles/pages.css';

function parseQuestionsFromAptitude(rows) {
  if (!rows || !rows.length) return [];
  const questions = [];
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
  const { loadInterests, recommendCareers, getQuestions, evaluateAssessment } = useServices();
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [availableInterests, setAvailableInterests] = useState([]);
  const [selectedInterests, setSelectedInterests] = useState([]);
  const [recommendations, setRecommendations] = useState(null);
  const [evaluation, setEvaluation] = useState(null);
  const [loading, setLoading] = useState(true);

  // Map interestName -> tags (from interests.csv 'tags' column) for robust matching
  const [interestTagMap, setInterestTagMap] = useState({});

  useEffect(() => {
    async function loadAll() {
      setLoading(true);
      try {
        const [qs, ints] = await Promise.all([getQuestions(10, 'aptitude,logical'), loadInterests()]);
        setQuestions(qs.questions || []);

        // Build interest list
        const names = [];
        (ints || []).forEach((r) => {
          const name = (r.interest || r.name || r.tag || '').trim();
          if (name) names.push(name);
        });
        setAvailableInterests(Array.from(new Set(names)));
      } catch (err) {
        console.error('Error loading assessment data', err);
      } finally {
        setLoading(false);
      }
    }
    loadAll();
  }, [getQuestions, loadInterests]);

  function handleAnswer(id, value) {
    setAnswers((p) => ({ ...p, [id]: value }));
  }

  function toggleInterest(item) {
    // keep original display value in selectedInterests to show to user,
    // but use lowercased tags for matching later via interestTagMap.
    setSelectedInterests((prev) => {
      const has = prev.includes(item);
      const next = has ? prev.filter((i) => i !== item) : [...prev, item];
      console.log('Selected interests:', next);
      return next;
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    // For now, assume userId is 'test'
    const userId = 'test'; // TODO: get from auth

    try {
      const evalResult = await evaluateAssessment(userId, answers, questions);
      setEvaluation(evalResult);
      console.log('Evaluation:', evalResult);

      // Update profile in localStorage
      const profileKey = 'userProfile_test'; // Fixed key for test
      const saved = localStorage.getItem(profileKey);
      let profile = saved ? JSON.parse(saved) : {
        assessmentsTaken: 0,
        emotionAnalysisCount: 0,
        careerResultsSaved: 0,
        newsRead: 0,
        lastAssessment: 'Not started',
        createdAt: new Date().toLocaleDateString()
      };
      profile.assessmentsTaken += 1;
      profile.lastAssessment = new Date().toLocaleDateString();
      profile.skills = evalResult.skills;
      profile.interests = evalResult.suggestions.interests;
      localStorage.setItem(profileKey, JSON.stringify(profile));
    } catch (err) {
      console.error('Evaluation failed', err);
    }
  }

  if (loading) return <div className="page-wrapper"><main className="container">Loading assessment...</main></div>;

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
              <button type="submit" className="btn btn-primary">Evaluate Assessment</button>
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
              <p>We match your answers and interests to entries from careers.csv. Careers should include skill tags in "required_skills" and interest tags in "interest_tags".</p>
            </div>
          </aside>
        </div>

        {evaluation && (
          <section className="evaluation" style={{ marginTop: 28 }}>
            <h2>Assessment Results</h2>
            <p>Score: {evaluation.score}/{questions.length}</p>
            <p>Skills: {JSON.stringify(evaluation.skills)}</p>
            <p>Suggestions: Interests - {evaluation.suggestions.interests.join(', ')}, Skills to improve - {evaluation.suggestions.skillsToImprove.join(', ')}</p>
            
            {evaluation.suggestions.detailed && (
              <div>
                <h3>Detailed Recommendations</h3>
                {Object.entries(evaluation.suggestions.detailed).map(([skill, data]) => (
                  <div key={skill} style={{ marginBottom: 20 }}>
                    <h4>{skill.toUpperCase()} Skills</h4>
                    <p><strong>Upgrade:</strong> {data.upgrade}</p>
                    <p><strong>Learn:</strong> {data.learn}</p>
                    <h5>Courses:</h5>
                    <ul>
                      {data.courses.map((course, idx) => (
                        <li key={idx}>
                          <strong>{course.name}</strong> ({course.platform}) - {course.details}
                          <br />
                          <a href={course.link} target="_blank" rel="noopener noreferrer">Link</a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
            
            {evaluation.suggestions.trendingAI && evaluation.suggestions.trendingAI.length > 0 && (
              <div>
                <h3>Trending AI Courses & Tutorials</h3>
                <ul>
                  {evaluation.suggestions.trendingAI.map((course, idx) => (
                    <li key={idx}>
                      <strong>{course.name}</strong> ({course.platform}) - {course.details}
                      <br />
                      <a href={course.link} target="_blank" rel="noopener noreferrer">Link</a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}