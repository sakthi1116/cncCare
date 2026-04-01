import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, Download } from 'lucide-react';

const ToolPathSimulation = ({ fileContent, fileName }) => {
  const canvasRef = useRef(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [pathData, setPathData] = useState(null);
  const animationFrameRef = useRef(null);
  const timeRef = useRef(0);

  // Parse G-code to extract tool path
  const parseGCode = (content) => {
    if (!content) {
      return {
        moves: [{ x: 0, y: 0, z: 0, laserOn: false }],
        bounds: { minX: -10, maxX: 10, minY: -10, maxY: 10 },
        width: 100,
        height: 100
      };
    }

    const lines = content.split('\n');
    let currentPos = { x: 0, y: 0, z: 5 }; // Z starts at safe height (>0)
    let moves = [];
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;

    const addMove = (x, y, z, laserOn) => {
      moves.push({ x, y, z, laserOn });
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
    };

    // Helper function to interpolate arc with high resolution for smooth curves
    const interpolateArc = (startX, startY, endX, endY, centerI, centerJ, isClockwise, steps = 50, isCutting) => {
      const centerX = startX + centerI;
      const centerY = startY + centerJ;

      const radius = Math.sqrt(
        (startX - centerX) * (startX - centerX) + 
        (startY - centerY) * (startY - centerY)
      );

      const startAngle = Math.atan2(startY - centerY, startX - centerX);
      const endAngle = Math.atan2(endY - centerY, endX - centerX);

      let deltaAngle = endAngle - startAngle;

      if (isClockwise) {
        if (deltaAngle > 0) deltaAngle -= Math.PI * 2;
      } else {
        if (deltaAngle < 0) deltaAngle += Math.PI * 2;
      }

      const stepAngle = deltaAngle / steps;

      // Generate interpolated points - draw only if cutting (Z < 0)
      for (let i = 1; i < steps; i++) {
        const angle = startAngle + stepAngle * i;
        const x = centerX + radius * Math.cos(angle);
        const y = centerY + radius * Math.sin(angle);
        addMove(x, y, currentPos.z, isCutting);
      }

      // Add exact endpoint
      addMove(endX, endY, currentPos.z, isCutting);
      currentPos.x = endX;
      currentPos.y = endY;
    };

    lines.forEach((line) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith(';') || trimmed.startsWith('%')) return;

      // Extract X, Y, Z coordinates
      const xMatch = trimmed.match(/X(-?\d+\.?\d*)/i);
      const yMatch = trimmed.match(/Y(-?\d+\.?\d*)/i);
      const zMatch = trimmed.match(/Z(-?\d+\.?\d*)/i);

      // Update Z first to know cutting state
      if (zMatch) {
        currentPos.z = parseFloat(zMatch[1]);
      }

      // Determine if this is a cutting move (Z < 0)
      const isCutting = currentPos.z < 0;

      // Update X and Y
      if (xMatch) currentPos.x = parseFloat(xMatch[1]);
      if (yMatch) currentPos.y = parseFloat(yMatch[1]);

      // Parse G-codes
      const gMatch = trimmed.match(/G(\d+)/i);
      if (gMatch) {
        const gCode = gMatch[1];

        // G00 - Rapid movement (never draw)
        if (gCode === '0' || gCode === '00') {
          addMove(currentPos.x, currentPos.y, currentPos.z, false);
          return;
        }

        // G01 - Linear interpolation (draw only if Z < 0)
        if (gCode === '1' || gCode === '01') {
          addMove(currentPos.x, currentPos.y, currentPos.z, isCutting);
          return;
        }

        // G02 - Clockwise arc (draw only if Z < 0)
        if (gCode === '2' || gCode === '02') {
          const iMatch = trimmed.match(/I(-?\d+\.?\d*)/i);
          const jMatch = trimmed.match(/J(-?\d+\.?\d*)/i);

          const endX = currentPos.x;
          const endY = currentPos.y;
          const centerI = iMatch ? parseFloat(iMatch[1]) : 0;
          const centerJ = jMatch ? parseFloat(jMatch[1]) : 0;

          const prevX = xMatch ? parseFloat(xMatch[1]) - centerI : currentPos.x - centerI;
          const prevY = yMatch ? parseFloat(yMatch[1]) - centerJ : currentPos.y - centerJ;

          interpolateArc(prevX, prevY, endX, endY, centerI, centerJ, true, 50, isCutting);
          return;
        }

        // G03 - Counter-clockwise arc (draw only if Z < 0)
        if (gCode === '3' || gCode === '03') {
          const iMatch = trimmed.match(/I(-?\d+\.?\d*)/i);
          const jMatch = trimmed.match(/J(-?\d+\.?\d*)/i);

          const endX = currentPos.x;
          const endY = currentPos.y;
          const centerI = iMatch ? parseFloat(iMatch[1]) : 0;
          const centerJ = jMatch ? parseFloat(jMatch[1]) : 0;

          const prevX = xMatch ? parseFloat(xMatch[1]) - centerI : currentPos.x - centerI;
          const prevY = yMatch ? parseFloat(yMatch[1]) - centerJ : currentPos.y - centerJ;

          interpolateArc(prevX, prevY, endX, endY, centerI, centerJ, false, 50, isCutting);
          return;
        }
      }

      // If Z changed but no G-code, still track movement
      addMove(currentPos.x, currentPos.y, currentPos.z, isCutting);
    });

    // Handle case where no valid moves found
    if (moves.length === 0 || !isFinite(minX) || !isFinite(maxX) || !isFinite(minY) || !isFinite(maxY)) {
      return {
        moves: [{ x: 0, y: 0, z: 0, laserOn: false }],
        bounds: { minX: -10, maxX: 10, minY: -10, maxY: 10 },
        width: 100,
        height: 100
      };
    }

    // Add padding
    const padding = 10;
    minX -= padding;
    maxX += padding;
    minY -= padding;
    maxY += padding;

    const width = maxX - minX;
    const height = maxY - minY;

    return {
      moves,
      bounds: { minX, maxX, minY, maxY },
      width: width > 0 ? width : 100,
      height: height > 0 ? height : 100
    };
  };

  // Draw the tool path on canvas with turtle-style visualization
  const drawPath = (ctx, data, animationProgress = 1) => {
    const canvas = canvasRef.current;
    const padding = 40;
    const availableWidth = canvas.width - 2 * padding;
    const availableHeight = canvas.height - 2 * padding;

    const scale = Math.min(
      availableWidth / (data.width || 100),
      availableHeight / (data.height || 100),
      8
    );

    const offsetX = padding - data.bounds.minX * scale;
    const offsetY = padding - data.bounds.minY * scale;

    // Clear canvas with white background (turtle-style)
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid with coordinates (turtle-style reference grid)
    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 0.5;
    ctx.font = '10px monospace';
    ctx.fillStyle = '#999999';
    
    for (let i = 0; i <= 5; i++) {
      const x = padding + (i * availableWidth) / 5;
      const y = padding + (i * availableHeight) / 5;
      
      ctx.beginPath();
      ctx.moveTo(x, padding);
      ctx.lineTo(x, canvas.height - padding);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(canvas.width - padding, y);
      ctx.stroke();
    }

    // Draw border
    ctx.strokeStyle = '#999999';
    ctx.lineWidth = 2;
    ctx.strokeRect(padding, padding, availableWidth, availableHeight);

    // Draw the path that's been drawn so far (BLACK LINE - the actual drawing)
    const moveCount = Math.floor(data.moves.length * animationProgress);
    
    if (moveCount > 1) {
      // Check if we're back at start point - if so, stop drawing one step before
      let drawUntil = moveCount;
      if (moveCount > 2) {
        const firstMove = data.moves[0];
        const currentMove = data.moves[moveCount - 1];
        
        const distance = Math.sqrt(
          Math.pow(currentMove.x - firstMove.x, 2) + 
          Math.pow(currentMove.y - firstMove.y, 2)
        );
        
        // If we're back at start, draw only up to previous point
        if (distance < 1) {
          drawUntil = moveCount - 1;
        }
      }
      
      // Turtle-style thick black pen for drawing
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 3;
      ctx.setLineDash([]);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.beginPath();
      const firstMove = data.moves[0];
      ctx.moveTo(offsetX + firstMove.x * scale, offsetY + firstMove.y * scale);

      for (let i = 1; i < drawUntil; i++) {
        const move = data.moves[i];
        
        // Only draw lines where laserOn is true (cutting)
        if (move.laserOn) {
          const x = offsetX + move.x * scale;
          const y = offsetY + move.y * scale;
          ctx.lineTo(x, y);
        } else {
          // Pen up - start new path
          ctx.stroke();
          ctx.beginPath();
          const x = offsetX + move.x * scale;
          const y = offsetY + move.y * scale;
          ctx.moveTo(x, y);
        }
      }
      ctx.stroke();
    }

    // Draw start point (green circle)
    if (moveCount > 0) {
      const firstMove = data.moves[0];
      const startX = offsetX + firstMove.x * scale;
      const startY = offsetY + firstMove.y * scale;
      
      // Start point glow
      ctx.fillStyle = 'rgba(0, 200, 0, 0.2)';
      ctx.beginPath();
      ctx.arc(startX, startY, 12, 0, Math.PI * 2);
      ctx.fill();

      // Start point circle
      ctx.fillStyle = '#00cc00';
      ctx.beginPath();
      ctx.arc(startX, startY, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#008800';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Draw the MOVING POINTER (tool/pen) with animation
    if (moveCount > 0) {
      let displayIndex = moveCount - 1;
      
      // Check if we're back at start - if so, use previous position for pointer
      if (moveCount > 2) {
        const firstMove = data.moves[0];
        const currentMove = data.moves[moveCount - 1];
        
        const distance = Math.sqrt(
          Math.pow(currentMove.x - firstMove.x, 2) + 
          Math.pow(currentMove.y - firstMove.y, 2)
        );
        
        if (distance < 1) {
          displayIndex = moveCount - 2;
        }
      }
      
      const currentMove = data.moves[displayIndex];
      const toolX = offsetX + currentMove.x * scale;
      const toolY = offsetY + currentMove.y * scale;

      // Outer glow
      ctx.shadowColor = 'rgba(255, 0, 0, 0.5)';
      ctx.shadowBlur = 10;
      
      ctx.fillStyle = '#ff0000';
      ctx.beginPath();
      ctx.arc(toolX, toolY, 8, 0, Math.PI * 2);
      ctx.fill();

      // Tool triangle (turtle-style pointer)
      ctx.strokeStyle = '#cc0000';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(toolX, toolY - 10);
      ctx.lineTo(toolX + 8, toolY + 8);
      ctx.lineTo(toolX - 8, toolY + 8);
      ctx.closePath();
      ctx.stroke();
      
      ctx.fillStyle = '#ff6666';
      ctx.fill();

      // Reset shadow
      ctx.shadowColor = 'transparent';
    }

    // Draw progress and info
    ctx.fillStyle = '#333';
    ctx.font = 'bold 14px Arial';
    ctx.fillText('Turtle G-Code Visualization', padding, 25);

    // Draw title for legend
    ctx.fillStyle = '#666';
    ctx.font = '11px Arial';
    let legendY = canvas.height - 75;
    ctx.fillText('Legend:', padding, legendY);

    // Green circle legend
    legendY += 18;
    ctx.fillStyle = '#00cc00';
    ctx.beginPath();
    ctx.arc(padding + 10, legendY, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#666';
    ctx.fillText('Start Point', padding + 25, legendY + 4);

    // Black line legend
    legendY += 18;
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padding, legendY);
    ctx.lineTo(padding + 20, legendY);
    ctx.stroke();
    ctx.fillStyle = '#666';
    ctx.fillText('Drawn Path (Z < 0)', padding + 25, legendY + 4);

    // Red turtle legend
    legendY += 18;
    ctx.fillStyle = '#ff0000';
    ctx.beginPath();
    ctx.moveTo(padding + 10, legendY - 6);
    ctx.lineTo(padding + 15, legendY + 3);
    ctx.lineTo(padding + 5, legendY + 3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#666';
    ctx.fillText('Turtle Tool Position', padding + 25, legendY + 4);
  };

  // Animation loop
  useEffect(() => {
    if (!pathData || !isAnimating) return;

    const animate = () => {
      timeRef.current += 0.01;
      
      const moveCount = Math.floor(pathData.moves.length * timeRef.current);
      
      // Check if we've returned to start point (close to first point)
      if (moveCount > 2 && pathData.moves.length > 1) {
        const firstMove = pathData.moves[0];
        const currentMove = pathData.moves[moveCount - 1];
        
        // Check if current position is very close to start position
        const distance = Math.sqrt(
          Math.pow(currentMove.x - firstMove.x, 2) + 
          Math.pow(currentMove.y - firstMove.y, 2)
        );
        
        // If we're back at start, stop animation
        if (distance < 1) {
          timeRef.current = (moveCount - 1) / pathData.moves.length;
          setProgress(1);
          setIsAnimating(false);
          const canvas = canvasRef.current;
          const ctx = canvas.getContext('2d');
          drawPath(ctx, pathData, timeRef.current);
          return;
        }
      }
      
      // Auto-stop animation when complete
      if (timeRef.current > 1) {
        timeRef.current = 1;
        setProgress(1);
        setIsAnimating(false);
        return;
      }
      
      setProgress(timeRef.current);

      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      drawPath(ctx, pathData, timeRef.current);

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isAnimating, pathData]);

  // Initialize canvas and parse G-code
  useEffect(() => {
    if (!fileContent) return;

    const data = parseGCode(fileContent);
    console.log('Parsed G-code:', data);
    setPathData(data);

    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      drawPath(ctx, data, 0);
    }
  }, [fileContent]);

  // Redraw when progress changes (if not animating)
  useEffect(() => {
    if (!isAnimating && pathData) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      drawPath(ctx, pathData, progress);
    }
  }, [progress, isAnimating, pathData]);

  const handlePlayPause = () => {
    setIsAnimating(!isAnimating);
  };

  const handleReset = () => {
    setIsAnimating(false);
    timeRef.current = 0;
    setProgress(0);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (pathData) drawPath(ctx, pathData, 0);
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png');
    link.download = `${fileName || 'toolpath'}-simulation.png`;
    link.click();
  };

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      gap: '12px',
      background: '#f5f5f5',
      padding: '12px',
      borderRadius: '6px'
    }}>
      <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#333' }}>
        📐 Tool Path Simulation
      </div>
      
      <canvas
        ref={canvasRef}
        width={700}
        height={500}
        style={{
          border: '2px solid #333',
          borderRadius: '6px',
          background: '#fff',
          display: 'block',
          margin: '0 auto',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
        }}
      />

      <div style={{
        display: 'flex',
        gap: '8px',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        <button
          onClick={handlePlayPause}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            padding: '6px 12px',
            background: isAnimating ? '#ff6b6b' : '#4CAF50',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '12px',
            fontWeight: '500'
          }}
        >
          {isAnimating ? <Pause size={14} /> : <Play size={14} />}
          {isAnimating ? 'Pause' : 'Play'}
        </button>

        <button
          onClick={handleReset}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            padding: '6px 12px',
            background: '#2196F3',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '12px',
            fontWeight: '500'
          }}
        >
          <RotateCcw size={14} />
          Reset
        </button>

        <button
          onClick={handleDownload}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            padding: '6px 12px',
            background: '#9C27B0',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '12px',
            fontWeight: '500'
          }}
        >
          <Download size={14} />
          Export
        </button>
      </div>

      <div style={{
        fontSize: '11px',
        color: '#666',
        textAlign: 'center',
        background: progress >= 0.99 ? '#c8e6c9' : '#e8e8e8',
        padding: '8px',
        borderRadius: '4px',
        fontWeight: progress >= 0.99 ? '600' : '400',
        color: progress >= 0.99 ? '#2e7d32' : '#666'
      }}>
        {progress >= 0.99 ? '✓ Simulation Complete!' : `Progress: ${(progress * 100).toFixed(1)}%`}
      </div>

      <div style={{
        fontSize: '10px',
        color: '#666',
        background: '#f0f0f0',
        padding: '12px',
        borderRadius: '4px',
        lineHeight: '1.6'
      }}>
        <div style={{ fontWeight: '600', marginBottom: '6px', color: '#333' }}>📐 Simulation Guide:</div>
        <div>🟢 Green Circle: Starting point of the cutting path</div>
        <div>🔵 Blue Line: The exact cutting pattern/figure</div>
        <div>🔴 Red Circle: Current tool position during animation</div>
        <div style={{ marginTop: '6px', fontSize: '9px', color: '#999' }}>Light gray grid is for reference only</div>
      </div>
    </div>
  );
};

export default ToolPathSimulation;
