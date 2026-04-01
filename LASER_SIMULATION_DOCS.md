# SimulationCanvas Component Documentation

## Overview
`SimulationCanvas` is a React component that simulates CNC laser cutting operations on an HTML5 Canvas. It animates a laser head moving along a toolpath, drawing cutting lines only when the laser is ON.

## Component Location
```
frontend/src/components/SimulationCanvas.jsx
```

## Features
✅ Dark-themed canvas with grid background  
✅ Real-time laser head animation (red circle)  
✅ Green laser cutting lines (drawn when laser is ON)  
✅ Blue dashed rapid movement lines (laser OFF)  
✅ Interactive controls: Start, Pause, Stop, Reset  
✅ Speed control slider (0.5x to 3x)  
✅ Real-time X/Y coordinate display  
✅ Progress bar showing completion percentage  
✅ Status indicator (IDLE, RUNNING, PAUSED, COMPLETE)  
✅ Point counter showing current/total points  

## Toolpath Data Format

The component accepts a `toolpath` prop containing an array of points:

```javascript
[
  { x: number, y: number, laserOn: boolean },
  { x: 50, y: 50, laserOn: false },   // Move without cutting
  { x: 100, y: 100, laserOn: true },  // Cut line
  { x: 150, y: 150, laserOn: true },  // Continue cutting
  { x: 200, y: 50, laserOn: false },  // Rapid movement
]
```

### Toolpath Parameters:
- **x** (number): X coordinate in mm
- **y** (number): Y coordinate in mm  
- **laserOn** (boolean): true = cut, false = rapid move

## Usage Example

### Basic Implementation

```jsx
import SimulationCanvas from './components/SimulationCanvas';

function App() {
  const toolpath = [
    { x: 50, y: 50, laserOn: false },
    { x: 100, y: 50, laserOn: true },
    { x: 100, y: 100, laserOn: true },
    { x: 50, y: 100, laserOn: true },
  ];

  return <SimulationCanvas toolpath={toolpath} />;
}
```

### Generating Toolpath from G-code

```jsx
import SimulationCanvas from './components/SimulationCanvas';

function LaserApp({ gCodeContent }) {
  // Convert G-code to toolpath
  const toolpath = parseGCodeToToolpath(gCodeContent);

  return <SimulationCanvas toolpath={toolpath} />;
}

function parseGCodeToToolpath(content) {
  const points = [];
  let laserOn = false;
  
  // M3 = laser ON, M5 = laser OFF
  // G0/G00 = rapid movement
  // G1/G01 = cutting movement
  
  const lines = content.split('\n');
  lines.forEach(line => {
    if (line.includes('M3')) laserOn = true;
    if (line.includes('M5')) laserOn = false;
    
    const xMatch = line.match(/X([\d.]+)/);
    const yMatch = line.match(/Y([\d.]+)/);
    
    if (xMatch && yMatch) {
      points.push({
        x: parseFloat(xMatch[1]),
        y: parseFloat(yMatch[1]),
        laserOn: laserOn
      });
    }
  });
  
  return points;
}
```

## Canvas Colors & Elements

| Element | Color | Style |
|---------|-------|-------|
| Background | #1a1a1a | Dark grey |
| Grid | #333333 | 20px spacing |
| Axes/Border | #555555 | 2px outline |
| Laser Head (OFF) | #ff6666 | Light red circle |
| Laser Head (ON) | #ff0000 | Bright red + glow |
| Laser Head Glow | rgba(255,0,0,0.2-0.4) | Red shadow |
| Cut Lines | #00ff00 | Bright green |
| Rapid Lines | rgba(100,150,255,0.3) | Faded blue dashed |
| Progress Bar | #00ff00 | Green fill |
| Progress Bar BG | #333333 | Dark grey |

## Control Buttons

| Button | Action | Disabled When |
|--------|--------|---|
| **Start** | Begin animation | Already animating |
| **Pause/Resume** | Pause/resume animation | Not animating |
| **Stop** | Stop animation | Not animating |
| **Reset** | Reset to beginning | Always enabled |

## Speed Control

- Range: **0.5x to 3.0x**
- Default: **1.0x**
- Slider adjusts animation speed on-the-fly
- No need to restart animation

## Display Elements

### Coordinates Display
- Real-time X and Y position of laser head
- Updated with each animation frame
- Format: Fixed to 2 decimal places

### Progress Bar
- Shows percentage of toolpath completed
- Green fill indicates progress
- Percentage text displayed on right
- Updates in real-time

### Status Indicator
Shows current simulation state:
- **IDLE**: Waiting to start
- **RUNNING**: Animation in progress
- **PAUSED**: Animation paused
- **COMPLETE**: Toolpath finished

### Point Counter
- Shows current point index
- Format: "12 / 150" (current / total)

## Component Props

```javascript
<SimulationCanvas
  toolpath={Array}  // Array of points with x, y, laserOn
/>
```

| Prop | Type | Required | Default |
|------|------|----------|---------|
| toolpath | Array | No | [] |

## React Hooks Used

- **useRef**: Canvas element, animation frame, drawn path tracking
- **useEffect**: Initialization, animation loop, canvas redraw
- **useState**: Animation state, current index, progress, coordinates, speed

## Animation Logic

1. **Initialization**
   - Calculate bounds and scale
   - Initialize canvas
   - Reset state variables

2. **Animation Loop**
   - requestAnimationFrame for smooth 60fps
   - Increment current point based on speed
   - Check if laser is ON
   - Add point to drawn path if laser ON
   - Update coordinates and progress
   - Restart loop until toolpath complete

3. **Rendering**
   - Clear canvas with dark background
   - Draw grid and borders
   - Draw previously cut lines in green
   - Draw rapid movements (dashed blue)
   - Draw laser head (red circle)
   - Update progress bar and coordinates

## Performance Considerations

- **Canvas Size**: 900x600px (optimized for smooth rendering)
- **Animation Speed**: Configurable via speed slider
- **Point Interpolation**: Every 50ms by default
- **Grid**: 20px spacing (lightweight)
- **Memory**: Tracks only drawn points (efficient)

## Customization Options

### Modify Canvas Size
Edit these values in the component:
```javascript
<canvas width={900} height={600} ... />
```

### Change Colors
Modify constants in the component:
```javascript
ctx.fillStyle = '#1a1a1a'; // Background
ctx.strokeStyle = '#00ff00'; // Cut lines
ctx.fillStyle = '#ff0000'; // Laser head
```

### Adjust Grid Size
```javascript
const gridSize = 20; // Change to 10, 25, 50, etc.
```

### Modify Animation Timing
```javascript
setTimeout(() => {
  setCurrentIndex(prevIndex => prevIndex + 1);
}, 50 / speed); // Adjust 50ms interval
```

## Integration with ToolPathSimulation

Both components complement each other:

| Component | Use Case |
|-----------|----------|
| **ToolPathSimulation** | G-code visualization with black drawing line |
| **SimulationCanvas** | CNC laser simulation with laser ON/OFF logic |

Use `ToolPathSimulation` for general G-code preview and `SimulationCanvas` for laser-specific simulations.

## Known Limitations

- No collision detection
- No material removal visualization
- No support for Z-axis movement (2D only)
- Laser power not simulated
- No multi-head support

## Future Enhancements

- [ ] 3D depth visualization
- [ ] Material burn/removal effect
- [ ] Laser power intensity display
- [ ] Tool offset visualization
- [ ] Collision detection
- [ ] Export simulation as video
- [ ] Real-time G-code generation
- [ ] Undo/Redo functionality

## Example Patterns

### Square
```javascript
[
  { x: 50, y: 50, laserOn: false },
  { x: 100, y: 50, laserOn: true },
  { x: 100, y: 100, laserOn: true },
  { x: 50, y: 100, laserOn: true },
  { x: 50, y: 50, laserOn: true },
]
```

### Triangle
```javascript
[
  { x: 75, y: 25, laserOn: false },
  { x: 125, y: 100, laserOn: true },
  { x: 25, y: 100, laserOn: true },
  { x: 75, y: 25, laserOn: true },
]
```

### Text (Engraving)
```javascript
// Generate points for each character
// Use laser ON for cutting paths
// Use laser OFF for movement between characters
```

## Troubleshooting

**Issue**: Laser head not moving
- Check toolpath array is not empty
- Verify toolpath points have valid x, y, laserOn properties
- Ensure canvas ref is properly initialized

**Issue**: Animation too fast/slow
- Adjust speed slider
- Modify timeout interval in animation loop
- Check browser performance

**Issue**: Grid not visible
- Verify canvas background is dark
- Check grid line color is lighter than background
- Ensure grid spacing is appropriate

---

**Component Version**: 1.0.0  
**Last Updated**: March 31, 2026  
**License**: MIT
