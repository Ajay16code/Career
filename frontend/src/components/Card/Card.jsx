import React from 'react';
import '../../styles/card.css';

export default function Card({ icon, title, description, onClick, className = '' }) {
  return (
    <div className={`card ${className}`} onClick={onClick}>
      <div className="card-icon">{icon}</div>
      <h3 className="card-title">{title}</h3>
      <p className="card-description">{description}</p>
      <div className="card-arrow">→</div>
    </div>
  );
}
