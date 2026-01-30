import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Footer from '../components/Footer/Footer';
import Card from '../components/Card/Card';
import descriptionService from '../services/description.service';
import '../styles/pages.css';

export default function Home() {
  const navigate = useNavigate();
  const [descriptions, setDescriptions] = useState({
    assessment: 'Take our comprehensive assessment to discover careers that match your skills and interests.',
    emotion_analysis: 'Understand your emotional strengths and how they relate to career success.',
    tech_news: 'Stay updated with the latest technology trends and career opportunities.',
    career_results: 'Get personalized career recommendations based on your assessment results.'
  });

  useEffect(() => {
    // Fetch AI descriptions
    const fetchDescriptions = async () => {
      const allDescs = await descriptionService.getAllDescriptions();
      if (allDescs) {
        setDescriptions({
          assessment: allDescs.assessment || descriptions.assessment,
          emotion_analysis: allDescs.emotion_analysis || descriptions.emotion_analysis,
          tech_news: allDescs.tech_news || descriptions.tech_news,
          career_results: 'Get personalized career recommendations based on your assessment results.'
        });
      }
    };
    fetchDescriptions();
  }, []);

  const features = [
    {
      icon: '📋',
      title: 'Career Assessment',
      description: descriptions.assessment
    },
    {
      icon: '😊',
      title: 'Emotion Analysis',
      description: descriptions.emotion_analysis
    },
    {
      icon: '📰',
      title: 'Tech News',
      description: descriptions.tech_news
    },
    {
      icon: '📊',
      title: 'Results & Insights',
      description: descriptions.career_results
    }
  ];

  return (
    <div className="page-wrapper">
      <main className="home-main">
        {/* Hero Section */}
        <section className="hero">
          <div className="hero-content">
            <h1 className="hero-title">Find Your Perfect Career Path</h1>
            <p className="hero-subtitle">
              Career Compass helps you discover careers that match your strengths, interests, and aspirations.
            </p>
            <div className="hero-buttons">
              <button className="btn btn-primary" onClick={() => navigate('/assessment')}>
                Start Assessment
              </button>
              <button className="btn btn-secondary" onClick={() => navigate('/about')}>
                Learn More
              </button>
            </div>
          </div>
          <div className="hero-image">
            <div className="hero-visual">🎯</div>
          </div>
        </section>

        {/* Features Section */}
        <section className="features">
          <h2>Why Career Compass?</h2>
          <div className="features-grid">
            {features.map((feature, index) => (
              <Card
                key={index}
                icon={feature.icon}
                title={feature.title}
                description={feature.description}
                onClick={() => {
                  if (feature.title === 'Career Assessment') navigate('/assessment');
                  if (feature.title === 'Emotion Analysis') navigate('/emotion');
                  if (feature.title === 'Tech News') navigate('/news');
                  if (feature.title === 'Results & Insights') navigate('/results');
                }}
              />
            ))}
          </div>
        </section>

        {/* CTA Section */}
        <section className="cta">
          <h2>Ready to Start Your Journey?</h2>
          <p>Join thousands of users discovering their ideal career path.</p>
          <button className="btn btn-primary btn-large" onClick={() => navigate('/register')}>
            Sign Up Now
          </button>
        </section>
      </main>

      <Footer />
    </div>
  );
}
