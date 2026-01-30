import React from 'react';
import Footer from '../components/Footer/Footer';
import '../styles/pages.css';

export default function About() {
  return (
    <div className="page-wrapper">
      <main className="about-main container">
        <section className="about-hero">
          <h1>About Career Compass</h1>
          <p className="lead">
            Our mission is to help people find meaningful careers. We combine assessments, emotional insights,
            up-to-date tech news and AI-powered recommendations to help users discover career paths that match
            their strengths and interests.
          </p>
        </section>

        <section className="about-values">
          <h2>What we believe</h2>
          <div className="values-grid">
            <div className="value-card">
              <h3>Personalized</h3>
              <p>Each user receives recommendations based on their aptitude, interests and emotional strengths.</p>
            </div>
            <div className="value-card">
              <h3>Actionable</h3>
              <p>We provide clear next steps: skill suggestions, learning resources and job search tips tailored to you.</p>
            </div>
            <div className="value-card">
              <h3>Evidence-based</h3>
              <p>Our assessments use your data and curated career mappings to produce suggestions you can trust.</p>
            </div>
          </div>
        </section>

        <section className="about-team">
          <h2>How it works</h2>
          <ol>
            <li>Take a quick career assessment that measures aptitude and interests.</li>
            <li>Run an emotion analysis to understand strengths and mindset.</li>
            <li>Get personalized career matches and resources to pursue those careers.</li>
          </ol>
        </section>

        <section className="about-cta">
          <h2>Ready to explore?</h2>
          <p>Start the assessment and get a personalized career roadmap.</p>
          <a className="btn btn-primary" href="/assessment">Start Assessment</a>
        </section>
      </main>

      <Footer />
    </div>
  );
}