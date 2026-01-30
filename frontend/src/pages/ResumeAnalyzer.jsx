import React, {useState, useEffect} from 'react';
import '../styles/pages.css';
import descriptionService from '../services/description.service';

export default function ResumeAnalyzer(){
  const [jobDescription, setJobDescription] = useState('');
  const [files, setFiles] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('upload');
  const [aiDescription, setAiDescription] = useState('Loading...');
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [interviewQuestions, setInterviewQuestions] = useState(null);

  useEffect(() => {
    // Fetch AI description on component mount
    const fetchDescription = async () => {
      const desc = await descriptionService.getFeatureDescription('resume_analyzer');
      if (desc) {
        setAiDescription(desc);
      } else {
        setAiDescription('Resume Analyzer: Upload resumes and compare with job descriptions using AI-powered TF-IDF matching.');
      }
    };
    fetchDescription();

    const handleError = (event) => {
      console.error('Global error:', event.error);
      setError('An unexpected error occurred: ' + event.error?.message);
    };
    window.addEventListener('error', handleError);
    return () => window.removeEventListener('error', handleError);
  }, []);

  const handleFileChange = (e) => {
    const selectedFiles = e.target.files ? Array.from(e.target.files) : [];
    setFiles(selectedFiles);
    setError('');
    setResult(null);
  };

  const exportToCSV = async () => {
    if (!result) return;
    
    try {
      const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000';
      const res = await fetch(`${API_BASE}/api/resume/export-csv`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ analysis_data: result })
      });

      if (!res.ok) {
        throw new Error('Export failed');
      }

      // Create download link
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'resume_analysis.csv';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
    } catch (err) {
      console.error('Export error:', err);
      setError('Failed to export results');
    }
  };

  const exportToPDF = async () => {
    if (!result) return;
    
    try {
      const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000';
      const res = await fetch(`${API_BASE}/api/resume/export-pdf`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ analysis_data: result })
      });

      if (!res.ok) {
        throw new Error('PDF Export failed');
      }

      // Create download link
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'resume_analysis.pdf';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
    } catch (err) {
      console.error('PDF Export error:', err);
      setError('Failed to export PDF');
    }
  };

  const generateInterviewPrep = async () => {
    if (!files.length || !jobDescription) return;
    
    setError('');
    setLoading(true);

    try {
      // Get resume text from first file
      const resumeText = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsText(files[0]);
      });

      const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000';
      const res = await fetch(`${API_BASE}/api/resume/interview-questions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          job_description: jobDescription,
          resume_text: resumeText
        })
      });

      if (!res.ok) {
        throw new Error('Interview questions generation failed');
      }

      const data = await res.json();
      setInterviewQuestions(data.questions);
      
    } catch (err) {
      console.error('Interview prep error:', err);
      setError('Failed to generate interview questions');
    } finally {
      setLoading(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setLoading(true);

    if(!jobDescription || jobDescription.trim().length < 10){
      setError('Please enter a job description (at least 10 characters)');
      setLoading(false);
      return;
    }

    if(files.length === 0){
      setError('Please upload at least one resume');
      setLoading(false);
      return;
    }

    try{
      console.log('Sending to Node backend...');
      
      // Read all resume files as text
      const resumeTexts = await Promise.all(
        files.map(f => new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve({ name: f.name, text: reader.result });
          reader.onerror = reject;
          reader.readAsText(f);
        }))
      );

      const payload = {
        job_description: jobDescription,
        resume_texts: resumeTexts,
        language: selectedLanguage
      };

      const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000';
      const res = await fetch(`${API_BASE}/api/resume/analyze-match`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      console.log('Response status:', res.status);

      const responseText = await res.text();
      console.log('Response:', responseText.substring(0, 200));

      if(!res.ok){
        let errMessage = 'Server error';
        try {
          const errData = JSON.parse(responseText);
          errMessage = errData.error || errMessage;
        } catch(e) {
          errMessage = responseText || errMessage;
        }
        throw new Error(errMessage);
      }

      let data;
      try {
        data = JSON.parse(responseText);
      } catch(parseErr){
        console.error('Failed to parse response:', parseErr);
        throw new Error('Invalid response format from server');
      }
      
      console.log('Result:', data);
      setResult(data);
    }catch(err){
      const errorMsg = err?.message || 'Request failed';
      console.error('Analysis error:', errorMsg);
      setError(errorMsg);
    }finally{
      setLoading(false);
    }
  }

  return (
    <main className="auth-container">
      <div className="auth-wrapper">
        <div className="auth-card">
          <h1 className="auth-title">Resume Analyzer</h1>
          <p className="auth-subtitle">{aiDescription}</p>

          {error && <div className="error-message">{error}</div>}

          <form onSubmit={submit} className="auth-form">
            <div className="form-group">
              <label htmlFor="job-desc">📝 Job Description</label>
              <textarea 
                id="job-desc"
                value={jobDescription} 
                onChange={e => setJobDescription(e.target.value)} 
                rows={5} 
                placeholder="Paste the job description here..." 
                style={{fontFamily: 'system-ui, -apple-system, sans-serif', fontSize: '13px', padding: '8px'}}
              />
            </div>

            <div className="form-group">
              <label htmlFor="resume-files">📄 Upload Resumes (PDF/DOCX/TXT)</label>
              <input 
                id="resume-files"
                type="file" 
                accept=".txt,.pdf,.doc,.docx" 
                onChange={handleFileChange}
                multiple
                style={{padding: '8px', cursor: 'pointer'}}
              />
              {files.length > 0 && <p style={{fontSize: '12px', color: '#667eea', margin: '4px 0 0 0'}}>✓ {files.length} file(s) selected</p>}
            </div>

            <button className="auth-button" type="submit" disabled={loading || !jobDescription.trim() || files.length === 0}>
              {loading? 'Analyzing...':'Analyze & Match'}
            </button>
          </form>

          {result && (
            <div style={{marginTop:20, padding: 16, background: '#f7fafc', borderRadius: 8, border: '1px solid #e2e8f0'}}>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16}}>
                <h3 style={{margin: 0, color: '#1a202c'}}>✨ Resume Analysis Results</h3>
                <div style={{display: 'flex', gap: '8px'}}>
                  <button 
                    onClick={exportToCSV}
                    style={{
                      padding: '8px 16px',
                      background: '#667eea',
                      color: 'white',
                      border: 'none',
                      borderRadius: 4,
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: 'bold'
                    }}
                    onMouseOver={(e) => e.target.style.background = '#5a67d8'}
                    onMouseOut={(e) => e.target.style.background = '#667eea'}
                  >
                    📊 Export CSV
                  </button>
                  <button 
                    onClick={exportToPDF}
                    style={{
                      padding: '8px 16px',
                      background: '#22c55e',
                      color: 'white',
                      border: 'none',
                      borderRadius: 4,
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: 'bold'
                    }}
                    onMouseOver={(e) => e.target.style.background = '#16a34a'}
                    onMouseOut={(e) => e.target.style.background = '#22c55e'}
                  >
                    📄 Export PDF
                  </button>
                  <button 
                    onClick={generateInterviewPrep}
                    style={{
                      padding: '8px 16px',
                      background: '#f59e0b',
                      color: 'white',
                      border: 'none',
                      borderRadius: 4,
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: 'bold'
                    }}
                    onMouseOver={(e) => e.target.style.background = '#d97706'}
                    onMouseOut={(e) => e.target.style.background = '#f59e0b'}
                  >
                    🎤 Interview Prep
                  </button>
                </div>
              </div>
              
              {/* Accuracy Score */}
              {result.accuracy_score !== undefined && (
                <div style={{marginBottom: 16, padding: 12, background: '#e0f2fe', borderRadius: 6, border: '1px solid #0284c7'}}>
                  <div style={{fontSize: '14px', fontWeight: 'bold', color: '#0c4a6e', marginBottom: 4}}>Overall Match Score</div>
                  <div style={{fontSize: '32px', fontWeight: 'bold', color: '#0284c7'}}>{result.accuracy_score}%</div>
                  <div style={{fontSize: '12px', color: '#0c4a6e', marginTop: 4}}>{result.accuracy_message}</div>
                </div>
              )}

              {/* Matching Resumes */}
              {result.top_resumes && result.top_resumes.length > 0 && (
                <div style={{marginBottom: 16}}>
                  <h4 style={{margin: '0 0 8px 0', color: '#1a202c', fontSize: '14px'}}>📄 Resume Rankings</h4>
                  <ul style={{margin: 0, paddingLeft: 20, listStyle: 'none'}}>
                    {result.top_resumes.map((resume, idx) => (
                      <li key={idx} style={{marginBottom: 8, paddingLeft: 0}}>
                        <div style={{fontSize: '13px', color: '#2d3748'}}>
                          <strong>{resume.name}</strong>
                          <div style={{display: 'flex', alignItems: 'center', marginTop: 4}}>
                            <div style={{width: '100px', height: '8px', background: '#e2e8f0', borderRadius: 4, marginRight: 8, overflow: 'hidden'}}>
                              <div style={{width: `${resume.match_score * 100}%`, height: '100%', background: '#667eea', borderRadius: 4}}></div>
                            </div>
                            <span style={{color: '#667eea', fontWeight: 'bold', fontSize: '12px'}}>{Math.round(resume.match_score * 100)}%</span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Skill Gap Analysis */}
              {result.skill_gap && (
                <div style={{marginBottom: 16, padding: 12, background: '#fef3c7', borderRadius: 6, border: '1px solid #f59e0b'}}>
                  <h4 style={{margin: '0 0 8px 0', color: '#92400e', fontSize: '13px'}}>🎯 Skills Gap</h4>
                  <div style={{fontSize: '12px', color: '#b45309', whiteSpace: 'pre-wrap', lineHeight: 1.6}}>
                    {result.skill_gap}
                  </div>
                </div>
              )}

              {/* AI Recommendations */}
              {result.ai_recommendations && (
                <div style={{marginBottom: 16, padding: 12, background: '#f0fdf4', borderRadius: 6, border: '1px solid #22c55e'}}>
                  <h4 style={{margin: '0 0 8px 0', color: '#15803d', fontSize: '13px'}}>💡 Improvement Recommendations</h4>
                  <div style={{fontSize: '12px', color: '#166534', whiteSpace: 'pre-wrap', lineHeight: 1.6}}>
                    {result.ai_recommendations}
                  </div>
                </div>
              )}

              {/* Keywords to Add */}
              {result.keywords_to_add && result.keywords_to_add.length > 0 && (
                <div style={{marginBottom: 16, padding: 12, background: '#fce7f3', borderRadius: 6, border: '1px solid #ec4899'}}>
                  <h4 style={{margin: '0 0 8px 0', color: '#831843', fontSize: '13px'}}>🔑 Keywords to Add to Resume</h4>
                  <div style={{display: 'flex', flexWrap: 'wrap', gap: 6}}>
                    {result.keywords_to_add.map((keyword, idx) => (
                      <span key={idx} style={{
                        fontSize: '11px',
                        background: '#ec4899',
                        color: 'white',
                        padding: '4px 8px',
                        borderRadius: 4,
                        fontWeight: 500
                      }}>
                        {keyword}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Matched Skills */}
              {result.matched_skills && result.matched_skills.length > 0 && (
                <div style={{marginBottom: 16, padding: 12, background: '#dbeafe', borderRadius: 6, border: '1px solid #0284c7'}}>
                  <h4 style={{margin: '0 0 8px 0', color: '#0c4a6e', fontSize: '13px'}}>✅ Strong Matches (Skills Present)</h4>
                  <div style={{display: 'flex', flexWrap: 'wrap', gap: 6}}>
                    {result.matched_skills.map((skill, idx) => (
                      <span key={idx} style={{
                        fontSize: '11px',
                        background: '#0284c7',
                        color: 'white',
                        padding: '4px 8px',
                        borderRadius: 4,
                        fontWeight: 500
                      }}>
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {interviewQuestions && interviewQuestions.length > 0 && (
            <div style={{marginTop:20, padding: 16, background: '#fefce8', borderRadius: 8, border: '1px solid #f59e0b'}}>
              <h3 style={{marginTop: 0, color: '#92400e'}}>🎤 Interview Preparation Questions</h3>
              <p style={{fontSize: '12px', color: '#a16207', marginBottom: 16}}>
                Practice these questions to prepare for your interview. Questions are categorized by type and difficulty.
              </p>
              
              {interviewQuestions.map((q, idx) => (
                <div key={idx} style={{marginBottom: 16, padding: 12, background: 'white', borderRadius: 6, border: '1px solid #fbbf24'}}>
                  <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8}}>
                    <span style={{
                      fontSize: '11px',
                      background: q.category === 'technical' ? '#dc2626' : q.category === 'behavioral' ? '#7c3aed' : '#059669',
                      color: 'white',
                      padding: '2px 6px',
                      borderRadius: 3,
                      fontWeight: 'bold',
                      textTransform: 'uppercase'
                    }}>
                      {q.category}
                    </span>
                    <span style={{
                      fontSize: '11px',
                      background: q.difficulty === 'easy' ? '#10b981' : q.difficulty === 'medium' ? '#f59e0b' : '#ef4444',
                      color: 'white',
                      padding: '2px 6px',
                      borderRadius: 3,
                      fontWeight: 'bold'
                    }}>
                      {q.difficulty}
                    </span>
                  </div>
                  <p style={{fontSize: '14px', color: '#1f2937', margin: 0, lineHeight: 1.5}}>
                    {idx + 1}. {q.question}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  )
}

