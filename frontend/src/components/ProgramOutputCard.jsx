import React, { useState, useEffect } from 'react';
import io from 'socket.io-client';
import ToolPathSimulation from './ToolPathSimulation';

const ProgramOutputCard = ({ uploadedFile, analysisResult }) => {
  const [machineState, setMachineState] = useState(null);
  const [fileContent, setFileContent] = useState(null);

  useEffect(() => {
    const socket = io('http://localhost:3001');

    socket.on('machine-state', (data) => {
      setMachineState(data);
    });

    return () => socket.disconnect();
  }, []);

  // Fetch file content when uploadedFile changes
  useEffect(() => {
    if (analysisResult?.filePath) {
      console.log('ProgramOutputCard fetching:', analysisResult.filePath);
      fetch(`http://localhost:3001/api/files/${encodeURIComponent(analysisResult.filePath)}`)
        .then(res => {
          console.log('ProgramOutputCard response:', res.status);
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json();
        })
        .then(data => {
          console.log('ProgramOutputCard file content:', data.content?.length, 'bytes');
          setFileContent(data.content);
        })
        .catch(err => console.error('ProgramOutputCard fetch error:', err));
    }
  }, [analysisResult]);

  return (
    <div className="card operations-card">
      <div className="card-header-flex">
        <h3 className="card-title">📋 Program Output</h3>
        <span style={{ fontSize: '11px', background: '#4CAF50', color: 'white', padding: '4px 8px', borderRadius: '3px' }}>
          Ready
        </span>
      </div>

      <div style={{ fontSize: '12px', paddingLeft: '10px' }}>
        {/* Tool Path Simulation - Show when file is uploaded */}
        {fileContent && (
          <div style={{ marginBottom: '12px', paddingBottom: '12px', borderBottom: '1px solid #eee' }}>
            <ToolPathSimulation fileContent={fileContent} fileName={uploadedFile} />
          </div>
        )}

        {/* Program Info - Show when file is uploaded */}
        {uploadedFile && analysisResult && (
          <div style={{ marginBottom: '12px', paddingBottom: '12px', borderBottom: '1px solid #eee' }}>
            <div style={{ fontWeight: 'bold', marginBottom: '6px', color: '#333' }}>Program Info</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '11px' }}>
              <div>
                <div style={{ color: '#999' }}>File:</div>
                <div style={{ color: '#333', fontWeight: '500' }}>{uploadedFile}</div>
              </div>
              <div>
                <div style={{ color: '#999' }}>Status:</div>
                <div style={{ color: '#4CAF50', fontWeight: '500' }}>Validated ✓</div>
              </div>
              <div>
                <div style={{ color: '#999' }}>Code Lines:</div>
                <div style={{ color: '#2196F3', fontWeight: '500' }}>{analysisResult?.analysis?.codeLines || 0}</div>
              </div>
              <div>
                <div style={{ color: '#999' }}>Est. Time:</div>
                <div style={{ color: '#F57C00', fontWeight: '500' }}>~12.5 minutes</div>
              </div>
            </div>
          </div>
        )}

        {/* Machine Parameters - Always show */}
        <div style={{ marginBottom: '12px', paddingBottom: '12px', borderBottom: '1px solid #eee' }}>
          <div style={{ fontWeight: 'bold', marginBottom: '6px', color: '#333' }}>Machine Parameters</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '11px' }}>
            <div>
              <div style={{ color: '#999' }}>Spindle Speed:</div>
              <div style={{ color: '#333', fontWeight: '500' }}>3500 RPM</div>
            </div>
            <div>
              <div style={{ color: '#999' }}>Feed Rate:</div>
              <div style={{ color: '#333', fontWeight: '500' }}>100 mm/min</div>
            </div>
            <div>
              <div style={{ color: '#999' }}>Tool:</div>
              <div style={{ color: '#333', fontWeight: '500' }}>T01 - End Mill</div>
            </div>
            <div>
              <div style={{ color: '#999' }}>Coolant:</div>
              <div style={{ color: '#4CAF50', fontWeight: '500' }}>Enabled</div>
            </div>
          </div>
        </div>

        {/* Live Machine Status - Always show if machineState exists */}
        {machineState && (
          <div style={{ marginBottom: '12px', paddingBottom: '12px', borderBottom: '1px solid #eee' }}>
            <div style={{ fontWeight: 'bold', marginBottom: '6px', color: '#333' }}>📊 Live Machine Status</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px', fontSize: '10px' }}>
              <div style={{ background: '#f5f5f5', padding: '6px', borderRadius: '3px' }}>
                <div style={{ color: '#999' }}>X Axis</div>
                <div style={{ color: '#2196F3', fontWeight: 'bold' }}>{machineState.axes.X.position.toFixed(2)} mm</div>
              </div>
              <div style={{ background: '#f5f5f5', padding: '6px', borderRadius: '3px' }}>
                <div style={{ color: '#999' }}>Y Axis</div>
                <div style={{ color: '#2196F3', fontWeight: 'bold' }}>{machineState.axes.Y.position.toFixed(2)} mm</div>
              </div>
              <div style={{ background: '#f5f5f5', padding: '6px', borderRadius: '3px' }}>
                <div style={{ color: '#999' }}>Z Axis</div>
                <div style={{ color: '#2196F3', fontWeight: 'bold' }}>{machineState.axes.Z.position.toFixed(2)} mm</div>
              </div>
              <div style={{ background: '#f5f5f5', padding: '6px', borderRadius: '3px' }}>
                <div style={{ color: '#999' }}>Spindle Load</div>
                <div style={{ color: '#F57C00', fontWeight: 'bold' }}>{machineState.spindle.load.toFixed(1)}%</div>
              </div>
              <div style={{ background: '#f5f5f5', padding: '6px', borderRadius: '3px' }}>
                <div style={{ color: '#999' }}>Temp</div>
                <div style={{ color: '#F57C00', fontWeight: 'bold' }}>{machineState.spindle.temp.toFixed(1)}°C</div>
              </div>
              <div style={{ background: '#f5f5f5', padding: '6px', borderRadius: '3px' }}>
                <div style={{ color: '#999' }}>Coolant Level</div>
                <div style={{ color: '#4CAF50', fontWeight: 'bold' }}>{machineState.coolant.level.toFixed(1)}%</div>
              </div>
              <div style={{ background: '#f5f5f5', padding: '6px', borderRadius: '3px' }}>
                <div style={{ color: '#999' }}>X Velocity</div>
                <div style={{ color: '#9C27B0', fontWeight: 'bold' }}>{machineState.axes.X.velocity.toFixed(0)} mm/s</div>
              </div>
              <div style={{ background: '#f5f5f5', padding: '6px', borderRadius: '3px' }}>
                <div style={{ color: '#999' }}>Y Velocity</div>
                <div style={{ color: '#9C27B0', fontWeight: 'bold' }}>{machineState.axes.Y.velocity.toFixed(0)} mm/s</div>
              </div>
              <div style={{ background: '#f5f5f5', padding: '6px', borderRadius: '3px' }}>
                <div style={{ color: '#999' }}>Machine Status</div>
                <div style={{ color: machineState.status === 'Running' ? '#4CAF50' : '#f44336', fontWeight: 'bold' }}>{machineState.status}</div>
              </div>
            </div>
          </div>
        )}

        {/* Execution Ready */}
        {uploadedFile && analysisResult && (
          <div style={{ padding: '8px', background: '#e8f5e9', borderRadius: '3px', color: '#2e7d32', fontSize: '11px', fontWeight: '500' }}>
            ✓ Program ready for execution. Click "Run" to start machining.
          </div>
        )}
      </div>
    </div>
  );
};

export default ProgramOutputCard;
