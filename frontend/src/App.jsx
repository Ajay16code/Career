import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase';
import Home from './pages/Home';
import About from './pages/About';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import ResumeAnalyzer from './pages/ResumeAnalyzer';
import LearningPath from './pages/LearningPath';
import Assessment from './pages/Assessment';
import Emotion from './pages/Emotion';
import Results from './pages/Results';
import TechNews from './pages/TechNews';
import Chatbot from './pages/Chatbot';
import Navbar from './components/Navbar/Navbar';
import { ServicesProvider } from './contexts/ServicesContext';
import './styles/main.css';

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return <div className="loading-screen">Loading...</div>;
  }

  return (
    // Wrap app with ServicesProvider so pages can use useServices()
    <ServicesProvider>
      <Router>
        <Navbar user={user} />
        <Routes>
          <Route path="/" element={<Home user={user} />} />
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
          <Route path="/register" element={user ? <Navigate to="/" /> : <Register />} />
          <Route path="/profile" element={user ? <Profile user={user} /> : <Navigate to="/login" />} />
          <Route path="/resume-analyzer" element={<ResumeAnalyzer />} />
          <Route path="/learning-path" element={<LearningPath />} />
          <Route path="/assessment" element={<Assessment />} />
          <Route path="/emotion" element={<Emotion />} />
          <Route path="/results" element={<Results />} />
          <Route path="/news" element={<TechNews />} />
          <Route path="/chatbot" element={<Chatbot />} />
        </Routes>
      </Router>
    </ServicesProvider>
  );
}