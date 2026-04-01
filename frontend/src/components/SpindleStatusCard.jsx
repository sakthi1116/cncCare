import React from 'react';
import { Gauge, Activity, Thermometer } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { format } from 'date-fns';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', padding: '0.5rem', borderRadius: '4px', fontSize: '12px' }}>
        <p>{`${payload[0].payload.timeStr}`}</p>
        <p>{`Load: ${payload[0].value.toFixed(1)}%`}</p>
      </div>
    );
  }
  return null;
};

const SpindleStatusCard = ({ load, vibration, temp, history }) => {
  return (
    <div className="card spindle-card">
      <h2 className="card-title">Spindle Status</h2>
      <div className="spindle-metrics">
        <div className="metric-item">
          <div className="metric-icon"><Gauge size={20} /></div>
          <span className="metric-label">Load</span>
          <span className="metric-value">{load.toFixed(0)}%</span>
        </div>
        <div className="metric-item">
          <div className="metric-icon"><Activity size={20} /></div>
          <span className="metric-label">Vibration</span>
          <span className="metric-value">{vibration.toFixed(1)} Hz</span>
        </div>
        <div className="metric-item">
          <div className="metric-icon"><Thermometer size={20} /></div>
          <span className="metric-label">Temp</span>
          <span className="metric-value">{temp.toFixed(0)}°C</span>
        </div>
      </div>
      <div className="spindle-chart">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={history} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={true} horizontal={true} stroke="#e2e8f0" />
            <XAxis dataKey="timeStr" tick={{ fontSize: 10, fill: '#94a3b8' }} tickMargin={10} minTickGap={30} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#94a3b8' }} />
            <Tooltip content={<CustomTooltip />} />
            <Line type="monotone" dataKey="load" stroke="#1e293b" strokeWidth={2} dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default SpindleStatusCard;
