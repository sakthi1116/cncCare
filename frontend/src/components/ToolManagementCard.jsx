import React from 'react';

const ToolManagementCard = () => {
  const tools = [
    { id: 'T1', name: 'End Mill 10mm', type: 'HSS', currentLife: 45, maxLife: 120, status: 'GOOD', color: '#22c55e' },
    { id: 'T2', name: 'Drill 6.5mm', type: 'Carbide', currentLife: 185, maxLife: 200, status: 'WARNING', color: '#eab308' },
    { id: 'T3', name: 'Face Mill 50mm', type: 'Insert', currentLife: 120, maxLife: 500, status: 'GOOD', color: '#22c55e' },
    { id: 'T4', name: 'Tap M8', type: 'HSS', currentLife: 300, maxLife: 300, status: 'REPLACE', color: '#ef4444' }
  ];

  return (
    <div className="card operations-card">
      <div className="card-header-flex">
        <h3 className="card-title">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{marginRight: '8px'}}><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path></svg>
          Tool Management
        </h3>
      </div>
      
      <div className="tool-list">
        {tools.map((tool, i) => {
          const remainingPercent = Math.max(0, Math.round(((tool.maxLife - tool.currentLife) / tool.maxLife) * 100));
          
          return (
            <div key={i} className="tool-item">
              <div className="tool-header">
                <div className="tool-info">
                  <span className="tool-id">{tool.id}</span>
                  <div className="tool-name-group">
                    <span className="tool-name">{tool.name}</span>
                    <span className="tool-type">{tool.type}</span>
                  </div>
                </div>
                <div className={`tool-status ${tool.status.toLowerCase()}`}>
                  {tool.status}
                </div>
              </div>
              <div className="tool-life-info">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                {tool.currentLife} / {tool.maxLife} min ({remainingPercent}% remaining)
              </div>
              <div className="progress-container">
                <div 
                  className="progress-bar" 
                  style={{ width: `${remainingPercent}%`, backgroundColor: tool.color }}
                ></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ToolManagementCard;
