import React from 'react';
import SimulationCanvas from './SimulationCanvas';

const LaserSimulationExample = () => {
  // Sample toolpath: Draw a square and a circle
  const sampleToolpath = [
    // Move to start of square (laser OFF)
    { x: 100, y: 100, laserOn: false },
    
    // Draw square (laser ON)
    { x: 200, y: 100, laserOn: true },
    { x: 200, y: 200, laserOn: true },
    { x: 100, y: 200, laserOn: true },
    { x: 100, y: 100, laserOn: true },
    
    // Move to circle start (laser OFF)
    { x: 350, y: 150, laserOn: false },
    
    // Draw circle using interpolated points (laser ON)
    { x: 380, y: 150, laserOn: true },
    { x: 395, y: 165, laserOn: true },
    { x: 400, y: 185, laserOn: true },
    { x: 395, y: 205, laserOn: true },
    { x: 380, y: 220, laserOn: true },
    { x: 360, y: 230, laserOn: true },
    { x: 340, y: 225, laserOn: true },
    { x: 325, y: 215, laserOn: true },
    { x: 315, y: 200, laserOn: true },
    { x: 310, y: 180, laserOn: true },
    { x: 315, y: 160, laserOn: true },
    { x: 330, y: 145, laserOn: true },
    { x: 350, y: 140, laserOn: true },
    { x: 350, y: 150, laserOn: true },
  ];

  return (
    <div style={{ width: '100%', maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{ textAlign: 'center', color: '#fff' }}>CNC Laser Cutting Simulation</h1>
      <SimulationCanvas toolpath={sampleToolpath} />
    </div>
  );
};

export default LaserSimulationExample;
