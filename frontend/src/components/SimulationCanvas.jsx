import React, { useRef, useEffect, useState } from "react";

const SimulationCanvas = ({ toolpath }) => {
  const canvasRef = useRef(null);
  const requestRef = useRef(null);

  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [laserPos, setLaserPos] = useState({ x: 0, y: 0 });

  // Draw grid
  const drawGrid = (ctx, width, height) => {
    ctx.strokeStyle = "#333";
    ctx.lineWidth = 0.5;
    const gridSize = 20;
    for (let x = 0; x < width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
  };

  // Main animation loop
  const animate = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const width = canvas.width;
    const height = canvas.height;

    ctx.fillStyle = "#222"; // dark background
    ctx.fillRect(0, 0, width, height);

    drawGrid(ctx, width, height);

    ctx.strokeStyle = "green";
    ctx.lineWidth = 2;
    ctx.beginPath();

    let lastPos = { x: toolpath[0].x, y: toolpath[0].y };
    ctx.moveTo(lastPos.x, lastPos.y);

    for (let i = 1; i <= currentIndex; i++) {
      const point = toolpath[i];
      if (point.laserOn) {
        ctx.lineTo(point.x, point.y);
      } else {
        ctx.moveTo(point.x, point.y);
      }
    }
    ctx.stroke();

    // Draw laser head
    const currentPoint = toolpath[currentIndex] || lastPos;
    ctx.fillStyle = "red";
    ctx.beginPath();
    ctx.arc(currentPoint.x, currentPoint.y, 5, 0, Math.PI * 2);
    ctx.fill();

    setLaserPos({ x: currentPoint.x, y: currentPoint.y });

    if (isRunning && !isPaused) {
      if (currentIndex < toolpath.length - 1) {
        setCurrentIndex((prev) => prev + speed);
        setProgress(((currentIndex + 1) / toolpath.length) * 100);
        requestRef.current = requestAnimationFrame(animate);
      } else {
        setIsRunning(false);
        cancelAnimationFrame(requestRef.current);
      }
    }
  };

  useEffect(() => {
    if (isRunning && !isPaused) {
      requestRef.current = requestAnimationFrame(animate);
    }
    return () => cancelAnimationFrame(requestRef.current);
  }, [isRunning, isPaused, currentIndex, speed]);

  const startSimulation = () => {
    setIsRunning(true);
    setIsPaused(false);
  };

  const pauseSimulation = () => {
    setIsPaused(true);
  };

  const stopSimulation = () => {
    setIsRunning(false);
    setIsPaused(false);
    setCurrentIndex(0);
    setProgress(0);
  };

  const resetSimulation = () => {
    setIsRunning(false);
    setIsPaused(false);
    setCurrentIndex(0);
    setProgress(0);
    setLaserPos({ x: 0, y: 0 });
  };

  return (
    <div style={{ textAlign: "center", color: "white", background: "#111", padding: "20px" }}>
      <canvas ref={canvasRef} width={600} height={400} style={{ border: "1px solid #555" }} />
      <div style={{ marginTop: "10px" }}>
        <button onClick={startSimulation}>Start</button>
        <button onClick={pauseSimulation}>Pause</button>
        <button onClick={stopSimulation}>Stop</button>
        <button onClick={resetSimulation}>Reset</button>
      </div>
      <div style={{ marginTop: "10px" }}>
        <progress value={progress} max="100" style={{ width: "300px", color: "green" }}></progress>
        <span> {Math.floor(progress)}%</span>
      </div>
      <div style={{ marginTop: "10px" }}>
        <strong>Laser Position:</strong> X: {laserPos.x}, Y: {laserPos.y}
      </div>
      <div style={{ marginTop: "10px" }}>
        <label>Speed Control: </label>
        <input
          type="range"
          min="1"
          max="10"
          value={speed}
          onChange={(e) => setSpeed(parseInt(e.target.value))}
        />
        <span> {speed}x</span>
      </div>
    </div>
  );
};

export default SimulationCanvas;
