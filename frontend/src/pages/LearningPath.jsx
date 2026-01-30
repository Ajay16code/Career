import React, { useState } from 'react';
import '../styles/pages.css';

export default function LearningPath() {
  const [assessmentScore, setAssessmentScore] = useState('');
  const [selectedInterest, setSelectedInterest] = useState('data-ai');
  const [learningPath, setLearningPath] = useState(null);

  const generateLearningPath = () => {
    const score = parseInt(assessmentScore);
    if (!score || score < 0 || score > 100) {
      alert('Please enter a valid assessment score (0-100)');
      return;
    }

    let pathData = {};

    // Score-based recommendations
    if (score >= 0 && score <= 39) {
      pathData = {
        level: 'Foundations',
        focus: 'Build core programming and math fundamentals',
        skills: ['Python basics', 'Basic statistics', 'Data structures', 'SQL fundamentals'],
        courses: [
          {
            name: 'Python for Everybody',
            platform: 'Coursera',
            instructor: 'University of Michigan',
            duration: '8 weeks',
            link: 'https://www.coursera.org/specializations/python',
            youtube: 'https://www.youtube.com/playlist?list=PLlRFEj9H3Oj7Bp8-DfGpfAfDBBcRxzPY',
            description: 'Complete Python programming fundamentals'
          },
          {
            name: 'Mathematics for Data Science',
            platform: 'Coursera',
            instructor: 'Imperial College London',
            duration: '6 weeks',
            link: 'https://www.coursera.org/specializations/mathematics-for-data-science',
            youtube: 'https://www.youtube.com/playlist?list=PLZHQObOWTQDM3UzUz5KT5jXGQK6kxqF2',
            description: 'Essential math concepts for data science'
          }
        ]
      };
    } else if (score >= 40 && score <= 69) {
      pathData = {
        level: 'Intermediate',
        focus: 'Develop data analysis and machine learning skills',
        skills: ['Data analysis with Pandas', 'Machine learning algorithms', 'Data visualization', 'Statistical modeling'],
        courses: [
          {
            name: 'IBM Data Science Professional Certificate',
            platform: 'Coursera',
            instructor: 'IBM',
            duration: '11 months',
            link: 'https://www.coursera.org/professional-certificates/ibm-data-science',
            youtube: 'https://www.youtube.com/playlist?list=PL9ooVrP1hQOHY-5X0Vz2Xv3v8Z1F7v8',
            description: 'Comprehensive data science certification'
          },
          {
            name: 'Machine Learning by Andrew Ng',
            platform: 'Coursera',
            instructor: 'Stanford University',
            duration: '11 weeks',
            link: 'https://www.coursera.org/learn/machine-learning',
            youtube: 'https://www.youtube.com/playlist?list=PLZ9qNFMHZ-A4rycgrgOYma6zxF4BZGGPW',
            description: 'Foundational machine learning course'
          }
        ]
      };
    } else if (score >= 70 && score <= 89) {
      pathData = {
        level: 'Advanced',
        focus: 'Master advanced ML techniques and deployment',
        skills: ['Deep learning', 'Model deployment', 'MLOps', 'Advanced algorithms'],
        courses: [
          {
            name: 'Deep Learning Specialization',
            platform: 'Coursera',
            instructor: 'Andrew Ng',
            duration: '5 months',
            link: 'https://www.coursera.org/specializations/deep-learning',
            youtube: 'https://www.youtube.com/playlist?list=PLkDaE6sCZn6Hn0vK8co82zjQtt3T2Nk',
            description: 'Advanced deep learning concepts'
          },
          {
            name: 'MLOps Specialization',
            platform: 'Coursera',
            instructor: 'Duke University',
            duration: '4 months',
            link: 'https://www.coursera.org/specializations/mlops',
            youtube: 'https://www.youtube.com/playlist?list=PL3MmuxUbc_hIUISrluw_A7wDSmfOhErJK',
            description: 'Machine learning operations and deployment'
          }
        ]
      };
    } else if (score >= 90 && score <= 100) {
      pathData = {
        level: 'Expert',
        focus: 'Research and cutting-edge AI development',
        skills: ['Research methodologies', 'Advanced AI architectures', 'Paper implementation', 'Innovation'],
        courses: [
          {
            name: 'Fast.ai Practical Deep Learning',
            platform: 'Fast.ai',
            instructor: 'Jeremy Howard & Sylvain Gugger',
            duration: 'Self-paced',
            link: 'https://course.fast.ai/',
            youtube: 'https://www.youtube.com/playlist?list=PLfYUBJiXbdtSvpQjSnJJCEh9-FXhWc1',
            description: 'Practical deep learning for coders'
          },
          {
            name: 'Hugging Face Transformers Course',
            platform: 'Hugging Face',
            instructor: 'Hugging Face Team',
            duration: 'Self-paced',
            link: 'https://huggingface.co/course/chapter1/1',
            youtube: 'https://www.youtube.com/playlist?list=PLo2EIpI_JMQtNtKNFFSMNIZwTJnvJJ',
            description: 'State-of-the-art NLP with transformers'
          }
        ]
      };
    }

    // Add trending AI/Data content based on interest
    if (selectedInterest === 'data-ai') {
      pathData.trending = {
        title: '🔥 Trending AI/Data Science Content (2024)',
        items: [
          {
            name: 'Large Language Models & Transformers',
            description: 'Core technology behind ChatGPT, Claude, and modern AI',
            coursera: 'https://www.coursera.org/specializations/generative-ai',
            youtube: 'https://www.youtube.com/playlist?list=PLZHQObOWTQDM3UzUz5KT5jXGQK6kxqF2'
          },
          {
            name: 'Computer Vision & Multimodal AI',
            description: 'Image recognition, video analysis, and multimodal systems',
            coursera: 'https://www.coursera.org/specializations/deep-learning',
            youtube: 'https://www.youtube.com/playlist?list=PLZHQObOWTQDM3UzUz5KT5jXGQK6kxqF2'
          },
          {
            name: 'MLOps & Production ML',
            description: 'Deploying and maintaining ML models in production',
            coursera: 'https://www.coursera.org/specializations/mlops',
            youtube: 'https://www.youtube.com/playlist?list=PL3MmuxUbc_hIUISrluw_A7wDSmfOhErJK'
          },
          {
            name: 'Generative AI & Diffusion Models',
            description: 'Creating images, text, and content with AI',
            coursera: 'https://www.coursera.org/specializations/generative-ai',
            youtube: 'https://www.youtube.com/playlist?list=PLZHQObOWTQDM3UzUz5KT5jXGQK6kxqF2'
          }
        ]
      };
    }

    setLearningPath(pathData);
  };

  return (
    <main className="auth-container">
      <div className="auth-wrapper">
        <div className="auth-card">
          <h1 className="auth-title">🎓 Personalized Learning Path</h1>
          <p className="auth-subtitle">
            Get customized skill development recommendations based on your assessment score
          </p>

          <div className="auth-form">
            <div className="form-group">
              <label htmlFor="score">📊 Your Assessment Score (0-100)</label>
              <input
                id="score"
                type="number"
                min="0"
                max="100"
                value={assessmentScore}
                onChange={(e) => setAssessmentScore(e.target.value)}
                placeholder="Enter your score"
                style={{padding: '8px', width: '100%', maxWidth: '200px'}}
              />
            </div>

            <div className="form-group">
              <label htmlFor="interest">🎯 Primary Interest Area</label>
              <select
                id="interest"
                value={selectedInterest}
                onChange={(e) => setSelectedInterest(e.target.value)}
                style={{padding: '8px', width: '100%', maxWidth: '250px'}}
              >
                <option value="data-ai">Data Science & AI</option>
                <option value="web-dev">Web Development</option>
                <option value="cybersecurity">Cybersecurity</option>
                <option value="cloud">Cloud Computing</option>
                <option value="mobile">Mobile Development</option>
              </select>
            </div>

            <button
              className="auth-button"
              onClick={generateLearningPath}
              disabled={!assessmentScore}
            >
              🚀 Generate My Learning Path
            </button>
          </div>

          {learningPath && (
            <div style={{marginTop: 30, padding: 20, background: '#f7fafc', borderRadius: 8, border: '1px solid #e2e8f0'}}>
              <h2 style={{color: '#1a202c', marginBottom: 20}}>
                📈 Your {learningPath.level} Level Learning Path
              </h2>

              <div style={{marginBottom: 20, padding: 15, background: '#e0f2fe', borderRadius: 6}}>
                <h3 style={{margin: '0 0 10px 0', color: '#0c4a6e'}}>🎯 Focus Area</h3>
                <p style={{margin: 0, color: '#0c4a6e', fontWeight: 'bold'}}>{learningPath.focus}</p>
              </div>

              <div style={{marginBottom: 20}}>
                <h3 style={{margin: '0 0 15px 0', color: '#1a202c'}}>🛠️ Key Skills to Develop</h3>
                <div style={{display: 'flex', flexWrap: 'wrap', gap: 8}}>
                  {learningPath.skills.map((skill, idx) => (
                    <span key={idx} style={{
                      background: '#667eea',
                      color: 'white',
                      padding: '6px 12px',
                      borderRadius: 20,
                      fontSize: '12px',
                      fontWeight: 'bold'
                    }}>
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div style={{marginBottom: 20}}>
                <h3 style={{margin: '0 0 15px 0', color: '#1a202c'}}>📚 Recommended Courses</h3>
                {learningPath.courses.map((course, idx) => (
                  <div key={idx} style={{marginBottom: 20, padding: 15, background: 'white', borderRadius: 6, border: '1px solid #e2e8f0'}}>
                    <h4 style={{margin: '0 0 8px 0', color: '#1a202c'}}>{course.name}</h4>
                    <p style={{margin: '0 0 10px 0', color: '#4a5568', fontSize: '14px'}}>{course.description}</p>
                    <div style={{display: 'flex', gap: 15, flexWrap: 'wrap', fontSize: '12px', color: '#718096'}}>
                      <span>📚 {course.platform}</span>
                      <span>👨‍🏫 {course.instructor}</span>
                      <span>⏱️ {course.duration}</span>
                    </div>
                    <div style={{marginTop: 12, display: 'flex', gap: 10}}>
                      <a href={course.link} target="_blank" rel="noopener noreferrer" style={{
                        background: '#22c55e',
                        color: 'white',
                        padding: '8px 16px',
                        borderRadius: 4,
                        textDecoration: 'none',
                        fontSize: '12px',
                        fontWeight: 'bold'
                      }}>
                        🎓 Enroll on {course.platform}
                      </a>
                      <a href={course.youtube} target="_blank" rel="noopener noreferrer" style={{
                        background: '#dc2626',
                        color: 'white',
                        padding: '8px 16px',
                        borderRadius: 4,
                        textDecoration: 'none',
                        fontSize: '12px',
                        fontWeight: 'bold'
                      }}>
                        📺 YouTube Tutorials
                      </a>
                    </div>
                  </div>
                ))}
              </div>

              {learningPath.trending && (
                <div style={{marginBottom: 20}}>
                  <h3 style={{margin: '0 0 15px 0', color: '#1a202c'}}>{learningPath.trending.title}</h3>
                  {learningPath.trending.items.map((item, idx) => (
                    <div key={idx} style={{marginBottom: 15, padding: 12, background: '#fef3c7', borderRadius: 6, border: '1px solid #f59e0b'}}>
                      <h4 style={{margin: '0 0 5px 0', color: '#92400e'}}>{item.name}</h4>
                      <p style={{margin: '0 0 10px 0', color: '#a16207', fontSize: '13px'}}>{item.description}</p>
                      <div style={{display: 'flex', gap: 10}}>
                        <a href={item.coursera} target="_blank" rel="noopener noreferrer" style={{
                          background: '#059669',
                          color: 'white',
                          padding: '6px 12px',
                          borderRadius: 4,
                          textDecoration: 'none',
                          fontSize: '11px',
                          fontWeight: 'bold'
                        }}>
                          📚 Coursera
                        </a>
                        <a href={item.youtube} target="_blank" rel="noopener noreferrer" style={{
                          background: '#dc2626',
                          color: 'white',
                          padding: '6px 12px',
                          borderRadius: 4,
                          textDecoration: 'none',
                          fontSize: '11px',
                          fontWeight: 'bold'
                        }}>
                          📺 YouTube
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div style={{marginTop: 20, padding: 15, background: '#f0fdf4', borderRadius: 6, border: '1px solid #22c55e'}}>
                <h4 style={{margin: '0 0 10px 0', color: '#15803d'}}>💡 Pro Tips</h4>
                <ul style={{margin: 0, paddingLeft: 20, color: '#166534', fontSize: '13px', lineHeight: 1.6}}>
                  <li>Start with 1-2 courses and focus on completion rather than quantity</li>
                  <li>Practice coding daily - consistency beats intensity</li>
                  <li>Build projects to apply what you learn</li>
                  <li>Join communities (Reddit, Discord, LinkedIn) for support</li>
                  <li>Update your resume/portfolio as you complete courses</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}