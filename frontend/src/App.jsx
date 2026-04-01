import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import Navbar from './components/Navbar';
import AxisCard from './components/AxisCard';
import SpindleStatusCard from './components/SpindleStatusCard';
import CoolantSystemCard from './components/CoolantSystemCard';
import OperationsView from './components/OperationsView';
import { format } from 'date-fns';

const SOCKET_SERVER_URL = "http://localhost:3001";

function App() {
  const [machineState, setMachineState] = useState(null);
  const [spindleHistory, setSpindleHistory] = useState([]);
  const [socket, setSocket] = useState(null);
  const [activeSlide, setActiveSlide] = useState(1);

  useEffect(() => {
    const newSocket = io(SOCKET_SERVER_URL);
    setSocket(newSocket);

    newSocket.on('machine-state', (data) => {
      setMachineState(data);
      
      const timeStr = format(new Date(), 'HH:mm:ss');
      setSpindleHistory(prev => {
        const newData = [...prev, { timeStr, load: data.spindle.load }];
        if (newData.length > 60) return newData.slice(newData.length - 60);
        return newData;
      });
    });

    return () => newSocket.close();
  }, []);

  const handleCoolantToggle = (isOn) => {
    if (socket) {
      socket.emit('toggle-coolant', isOn);
      // optimistic update
      setMachineState(prev => ({
        ...prev,
        coolant: { ...prev.coolant, isOn }
      }));
    }
  };

  const handleStatusChange = (status) => {
    if (socket) {
      socket.emit('set-status', status);
      setMachineState(prev => ({
        ...prev,
        status: status
      }));
    }
  };

  const handleReset = () => {
    if (socket) socket.emit('reset-machine');
  };

  const handleEmergencyStop = () => {
    if (socket) socket.emit('emergency-stop');
  };

  if (!machineState) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#f1f5f9' }}>Connecting to CNC Machine...</div>;
  }

  return (
    <div className="app-container">
      <Navbar 
        status={machineState.status} 
        onStatusChange={handleStatusChange} 
        onReset={handleReset}
        onEmergencyStop={handleEmergencyStop}
      />
      
      <div className="view-toggle-container">
        <div className="view-toggle">
          <button 
            className={`toggle-btn ${activeSlide === 1 ? 'active' : ''}`}
            onClick={() => setActiveSlide(1)}
          >
            Live Dashboard
          </button>
          <button 
            className={`toggle-btn ${activeSlide === 2 ? 'active' : ''}`}
            onClick={() => setActiveSlide(2)}
          >
            Operations Details
          </button>
        </div>
      </div>

      <main className="dashboard-content">
        {activeSlide === 1 ? (
          <>
            <div className="top-grid">
              <AxisCard title="X" 
                position={machineState.axes.X.position}
                velocity={machineState.axes.X.velocity}
                load={machineState.axes.X.load}
              />
              <AxisCard title="Y" 
                position={machineState.axes.Y.position}
                velocity={machineState.axes.Y.velocity}
                load={machineState.axes.Y.load}
              />
              <AxisCard title="Z" 
                position={machineState.axes.Z.position}
                velocity={machineState.axes.Z.velocity}
                load={machineState.axes.Z.load}
              />
            </div>

            <div className="middle-grid">
              <SpindleStatusCard 
                load={machineState.spindle.load}
                vibration={machineState.spindle.vibration}
                temp={machineState.spindle.temp}
                history={spindleHistory}
              />
              <CoolantSystemCard 
                isOn={machineState.coolant.isOn}
                level={machineState.coolant.level}
                flowRate={machineState.coolant.flowRate}
                onToggle={handleCoolantToggle}
              />
            </div>
          </>
        ) : (
          <OperationsView />
        )}
      </main>
    </div>
  );
}

export default App;
