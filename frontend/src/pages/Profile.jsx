import React, { useState, useEffect } from 'react';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { useNavigate } from 'react-router-dom';
import '../styles/pages.css';

export default function Profile({ user }) {
  const navigate = useNavigate();
  const [profileData, setProfileData] = useState({
    assessmentsTaken: 0,
    emotionAnalysisCount: 0,
    careerResultsSaved: 0,
    newsRead: 0,
    lastAssessment: 'Not started',
    createdAt: new Date().toLocaleDateString()
  });
  const [isEditing, setIsEditing] = useState(false);
  const [displayName, setDisplayName] = useState(user?.displayName || '');

  useEffect(() => {
    // Load user profile data from localStorage
    const uid = user?.uid || 'test';
    const saved = localStorage.getItem(`userProfile_${uid}`);
    if (saved) {
      setProfileData(JSON.parse(saved));
    }
  }, [user?.uid]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/');
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const saveProfile = async () => {
    // Save profile data to localStorage
    const uid = user?.uid || 'test';
    localStorage.setItem(`userProfile_${uid}`, JSON.stringify(profileData));
    setIsEditing(false);
  };

  return (
    <main className="profile-container">
      <div className="profile-wrapper">
        {/* Profile Header */}
        <div className="profile-header">
          <div className="profile-cover">
            <div className="profile-cover-gradient"></div>
          </div>
          
          <div className="profile-info">
            <div className="profile-avatar-large">
              {user?.photoURL ? (
                <img src={user.photoURL} alt="Profile" />
              ) : (
                <span>{(user?.displayName || user?.email).charAt(0).toUpperCase()}</span>
              )}
            </div>
            
            <div className="profile-details">
              <h1 className="profile-name">{user?.displayName || 'User'}</h1>
              <p className="profile-email">{user?.email}</p>
              <p className="profile-joined">Joined {profileData.createdAt}</p>
            </div>

            <button className="btn-logout" onClick={handleLogout}>
              Sign Out
            </button>
          </div>
        </div>

        {/* Stats Section */}
        <div className="profile-stats">
          <div className="stat-card">
            <div className="stat-icon">📋</div>
            <div className="stat-content">
              <p className="stat-number">{profileData.assessmentsTaken}</p>
              <p className="stat-label">Assessments Taken</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">😊</div>
            <div className="stat-content">
              <p className="stat-number">{profileData.emotionAnalysisCount}</p>
              <p className="stat-label">Emotion Analysis</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">🎯</div>
            <div className="stat-content">
              <p className="stat-number">{profileData.careerResultsSaved}</p>
              <p className="stat-label">Career Results Saved</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">📰</div>
            <div className="stat-content">
              <p className="stat-number">{profileData.newsRead}</p>
              <p className="stat-label">Articles Read</p>
            </div>
          </div>
        </div>

        {/* Activity Section */}
        <div className="profile-activity">
          <h2>Your Activity</h2>
          
          <div className="activity-list">
            <div className="activity-item">
              <div className="activity-icon">📋</div>
              <div className="activity-details">
                <p className="activity-title">Last Assessment</p>
                <p className="activity-description">{profileData.lastAssessment}</p>
              </div>
              <span className="activity-date">Today</span>
            </div>

            <div className="activity-item">
              <div className="activity-icon">🎓</div>
              <div className="activity-details">
                <p className="activity-title">Account Created</p>
                <p className="activity-description">Your Career Compass journey started</p>
              </div>
              <span className="activity-date">{profileData.createdAt}</span>
            </div>

            <div className="activity-item">
              <div className="activity-icon">🌟</div>
              <div className="activity-details">
                <p className="activity-title">Profile Complete</p>
                <p className="activity-description">You're all set to explore careers</p>
              </div>
              <span className="activity-date">Active</span>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="profile-actions">
          <h2>Quick Actions</h2>
          <div className="actions-grid">
            <button className="action-button" onClick={() => navigate('/assessment')}>
              <span className="action-icon">📋</span>
              <span className="action-label">Take Assessment</span>
            </button>
            <button className="action-button" onClick={() => navigate('/emotion')}>
              <span className="action-icon">😊</span>
              <span className="action-label">Emotion Analysis</span>
            </button>
            <button className="action-button" onClick={() => navigate('/results')}>
              <span className="action-icon">📊</span>
              <span className="action-label">View Results</span>
            </button>
            <button className="action-button" onClick={() => navigate('/news')}>
              <span className="action-icon">📰</span>
              <span className="action-label">Tech News</span>
            </button>
          </div>
        </div>

        {/* Account Settings */}
        <div className="profile-settings">
          <h2>Account Settings</h2>
          <div className="settings-list">
            <div className="settings-item">
              <div className="setting-info">
                <p className="setting-label">Email Address</p>
                <p className="setting-value">{user?.email}</p>
              </div>
              <span className="setting-badge verified">Verified</span>
            </div>
            <div className="settings-item">
              <div className="setting-info">
                <p className="setting-label">Account Type</p>
                <p className="setting-value">{user?.photoURL ? 'Google Account' : 'Email Account'}</p>
              </div>
              <span className="setting-badge">Active</span>
            </div>
            <div className="settings-item">
              <div className="setting-info">
                <p className="setting-label">User ID</p>
                <p className="setting-value">{user?.uid?.substring(0, 12)}...</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
