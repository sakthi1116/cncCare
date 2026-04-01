import React from 'react';

const AxisCard = ({ title, position, velocity, load }) => {
  return (
    <div className="card axis-card">
      <div className="axis-header">
        <h2>{title} Axis</h2>
        <span className="load-pct">Load: {load.toFixed(0)}%</span>
      </div>
      <div className="axis-stats">
        <div className="stat-group">
          <span className="stat-label">Position</span>
          <span className="stat-value">{position.toFixed(3)}</span>
        </div>
        <div className="stat-group right">
          <span className="stat-label">Velocity</span>
          <span className="stat-value">{velocity.toFixed(0)}</span>
        </div>
      </div>
      <div className="progress-container">
        <div 
          className="progress-bar" 
          style={{ width: `${Math.min(100, Math.max(0, load))}%` }}
        ></div>
      </div>
    </div>
  );
};

export default AxisCard;
