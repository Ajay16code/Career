import React from 'react';
import '../../styles/progressbar.css';

export default function ProgressBar({ current, total, label }) {
  const percentage = (current / total) * 100;

  return (
    <div className="progress-container">
      {label && <label className="progress-label">{label}</label>}
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${percentage}%` }}></div>
      </div>
      <span className="progress-text">{current} of {total}</span>
    </div>
  );
}
