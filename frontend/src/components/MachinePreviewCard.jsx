import React from 'react';
import { Eye, Maximize2 } from 'lucide-react';

const MachinePreviewCard = () => {
  return (
    <div className="card machine-preview-card">
      <div className="preview-header">
        <h2 className="card-title" style={{ marginBottom: 0 }}>
          <Eye size={20} /> Machine Preview
        </h2>
        <button className="settings-btn">
          <Maximize2 size={16} />
        </button>
      </div>
      <div className="preview-container">
        <img 
          src="https://images.unsplash.com/photo-1565514020179-026b92b84bb6?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80" 
          alt="CNC Machine Preview Placeholder" 
          className="preview-image" 
        />
      </div>
    </div>
  );
};

export default MachinePreviewCard;
