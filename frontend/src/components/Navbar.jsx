import React, { useState, useEffect } from 'react';
import { Settings, Pause, Square, Play } from 'lucide-react';
import { format } from 'date-fns';

const Navbar = ({ status, onStatusChange, onReset, onEmergencyStop }) => {
  const [time, setTime] = useState(new Date());
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <div className="brand">
          <div className="brand-icon">cc</div>
          <div className="brand-text">
            <h1>cncCARE</h1>
            <p>CNC Machine Control & Monitoring</p>
          </div>
        </div>
        <div className="status-badge">
          <div className={`status-dot ${status.toLowerCase()}`}></div>
          {status}
        </div>
      </div>
      <div className="navbar-right">
        <div className="time-display">
          <div className="time-label">Current Time</div>
          <div className="time-value">{format(time, 'HH:mm:ss')}</div>
        </div>
        <div className="controls">
          {status === 'Running' ? (
            <button className="pause-btn" onClick={() => onStatusChange?.('Paused')}>
              <Pause size={16} /> Pause
            </button>
          ) : (
            <button className="pause-btn" onClick={() => onStatusChange?.('Running')}>
              <Play size={16} /> Resume
            </button>
          )}
          <button className="stop-btn" onClick={() => onStatusChange?.('Stopped')}>
            <Square size={16} /> Stop
          </button>
        </div>
        <div style={{ position: 'relative' }}>
          <button className="settings-btn" onClick={() => setShowSettings(!showSettings)}>
            <Settings size={20} />
          </button>
          {showSettings && (
            <div className="settings-dropdown">
              <button onClick={() => { onReset?.(); setShowSettings(false); }}>Reset Simulation</button>
              <button onClick={() => { onEmergencyStop?.(); setShowSettings(false); }} className="danger">Emergency Stop</button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
