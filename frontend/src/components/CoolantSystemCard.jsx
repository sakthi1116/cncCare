import React from 'react';
import { Droplets } from 'lucide-react';

const CoolantSystemCard = ({ isOn, level, flowRate, onToggle }) => {
  return (
    <div className="card coolant-card">
      <div className="coolant-header">
        <h2 className="card-title">
          <Droplets size={20} /> Coolant System
        </h2>
        <div className="toggle-switch-container">
          <span className="toggle-label">{isOn ? 'ON' : 'OFF'}</span>
          <label className="toggle-switch">
            <input 
              type="checkbox" 
              checked={isOn} 
              onChange={(e) => onToggle(e.target.checked)} 
            />
            <span className="slider"></span>
          </label>
        </div>
      </div>
      
      <div className="coolant-metrics">
        <div className="coolant-level-section">
          <div className="flow-label">Level</div>
          <div className="level-text">{level.toFixed(0)}%</div>
          <div className="progress-container">
            <div 
              className="progress-bar" 
              style={{ width: `${Math.min(100, Math.max(0, level))}%` }}
            ></div>
          </div>
        </div>
        <div className="flow-rate-section">
          <div className="flow-label">Flow Rate</div>
          <div className="flow-value">{isOn ? flowRate.toFixed(1) : '0.0'} L/min</div>
        </div>
      </div>
    </div>
  );
};

export default CoolantSystemCard;
