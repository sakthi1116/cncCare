import React, { useState, useEffect } from 'react';
import io from 'socket.io-client';

const ActivityLogCard = () => {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    const socket = io('http://localhost:3001');

    // Listen for activity log updates
    socket.on('activity-log-updated', (activityLog) => {
      setLogs(activityLog);
    });

    // Fetch initial activity log
    fetch('http://localhost:3001/api/activity-log')
      .then(res => res.json())
      .then(data => setLogs(data))
      .catch(err => console.error('Error fetching activity log:', err));

    return () => socket.disconnect();
  }, []);

  const getIconForType = (type) => {
    switch(type) {
      case 'upload':
        return '📤';
      case 'delete':
        return '🗑️';
      case 'machine':
        return '⚙️';
      case 'system':
        return '⚡';
      default:
        return '📝';
    }
  };

  const getCategoryColor = (type) => {
    switch(type) {
      case 'upload':
        return '#4CAF50';
      case 'delete':
        return '#f44336';
      case 'machine':
        return '#2196F3';
      case 'system':
        return '#FF9800';
      default:
        return '#9C27B0';
    }
  };

  return (
    <div className="card operations-card">
      <div className="card-header-flex">
        <h3 className="card-title">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{marginRight: '8px'}}><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
          Activity Log
        </h3>
      </div>
      
      <div className="log-list">
        {logs.length === 0 ? (
          <div style={{ padding: '20px', textAlign: 'center', color: '#999' }}>
            No activities yet
          </div>
        ) : (
          logs.map((log, i) => (
            <div key={i} className="log-item" style={{ marginBottom: '12px', paddingBottom: '12px', borderBottom: '1px solid #eee' }}>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '16px' }}>{getIconForType(log.type)}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <span 
                      style={{
                        background: getCategoryColor(log.type),
                        color: 'white',
                        padding: '2px 8px',
                        borderRadius: '4px',
                        fontSize: '11px',
                        fontWeight: 'bold',
                        textTransform: 'uppercase'
                      }}
                    >
                      {log.type}
                    </span>
                    <span style={{ fontSize: '12px', color: '#999' }}>
                      {log.timestamp}
                    </span>
                  </div>
                  <div style={{ fontSize: '13px', color: '#333' }}>
                    {log.message}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ActivityLogCard;
