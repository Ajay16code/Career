import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from '../../firebase';
import './Navbar.css';

export default function Navbar({ user }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  async function handleSignOut() {
    try {
      await signOut(auth);
      navigate('/'); // redirect to home after sign out
    } catch (err) {
      console.error('Sign out failed', err);
    }
  }

  return (
    <header className="cc-header">
      <div className="cc-container">
        <div className="cc-brand">
          <Link to="/" className="cc-logo">🧭 <span className="cc-brand-text">Career Compass</span></Link>
        </div>

        {/* Mobile Menu Button */}
        <button 
          className="cc-mobile-menu-btn"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? '✕' : '☰'}
        </button>

        <nav className={`cc-nav ${mobileMenuOpen ? 'cc-nav-mobile-open' : ''}`} aria-label="Main">
          <Link to="/" onClick={() => setMobileMenuOpen(false)}>Home</Link>
          <Link to="/about" onClick={() => setMobileMenuOpen(false)}>About</Link>
          <Link to="/assessment" onClick={() => setMobileMenuOpen(false)}>Assessment</Link>
          <Link to="/emotion" onClick={() => setMobileMenuOpen(false)}>Emotion Analysis</Link>
          <Link to="/resume-analyzer" onClick={() => setMobileMenuOpen(false)}>Resume Analyzer</Link>
          <Link to="/learning-path" onClick={() => setMobileMenuOpen(false)}>Learning Path</Link>
          <Link to="/news" onClick={() => setMobileMenuOpen(false)}>Tech News</Link>
          <Link to="/chatbot" onClick={() => setMobileMenuOpen(false)}>Chatbot</Link>
        </nav>

        <div className="cc-user">
          {user ? (
            <div className="cc-avatar-wrapper">
              <button
                className="cc-avatar-btn"
                aria-haspopup="true"
                aria-expanded={open}
                onClick={() => setOpen((v) => !v)}
              >
                <img
                  src={user.photoURL || '/default-avatar.png'}
                  alt={user.displayName || 'Profile'}
                  className="cc-avatar"
                />
                <span className="cc-username-short">{user.displayName ? user.displayName.split(' ')[0] : 'Me'}</span>
              </button>

              {open && (
                <div className="cc-dropdown" role="menu">
                  <Link to="/profile" className="cc-dropdown-item" onClick={() => setOpen(false)}>Profile</Link>
                  <button className="cc-dropdown-item" onClick={handleSignOut}>Sign Out</button>
                </div>
              )}
            </div>
          ) : (
            <div className="cc-auth">
              <Link to="/login" className="cc-login">Login</Link>
              <Link to="/register" className="cc-cta-btn">Get Started</Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}