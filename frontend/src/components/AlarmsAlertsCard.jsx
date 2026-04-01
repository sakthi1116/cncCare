import React from 'react';

const AlarmsAlertsCard = () => {
  const alerts = [
    { id: 'W-301', code: 'warning', time: '10:45:23', message: 'Coolant level below 30%' },
    { id: 'W-205', code: 'warning', time: '10:15:48', message: 'Spindle temperature elevated' },
  ];

  return (
    <div className="card operations-card">
      <div className="card-header-flex">
        <h3 className="card-title">Alarms & Alerts</h3>
        <span className="active-count">Active: {alerts.length}</span>
      </div>
      
      <div className="alert-list">
        {alerts.map((alert, i) => (
          <div key={i} className={`alert-item ${alert.code}`}>
            <div className="alert-header">
              <div className="alert-id">
                {alert.code === 'warning' ? (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ca8a04" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
                ) : (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
                )}
                <span>{alert.id}</span>
              </div>
              <div className="alert-time">{alert.time}</div>
              <button className="close-btn" title="Dismiss">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>
            <div className="alert-message">{alert.message}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AlarmsAlertsCard;
