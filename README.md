# CNC CARE - G-code Simulator & Visualization

## 📋 Project Structure

### Core Folders
```
cncCARE/
├── backend/          (Express.js server - Port 3001)
│   ├── server.js     (API endpoints & Socket.io)
│   ├── package.json  (Dependencies)
│   └── uploads/      (G-code sample files & user uploads)
│       ├── CIRCLE_PATTERN.nc
│       ├── HEXAGON_PATTERN.nc
│       ├── STAR_PATTERN.nc
│       ├── SPIRAL_PATTERN.nc
│       ├── RECTANGLE_POCKET.nc
│       └── GRID_PATTERN.nc
│
├── frontend/         (React + Vite - Port 5174)
│   ├── src/
│   │   ├── components/
│   │   │   ├── ToolPathSimulation.jsx     (Canvas visualization & animation)
│   │   │   ├── ToolPathPreviewModal.jsx   (File preview modal)
│   │   │   ├── ProgramFilesCard.jsx       (File upload handler)
│   │   │   ├── OperationsView.jsx         (Main orchestrator)
│   │   │   └── [Other dashboard cards]
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
└── .gitignore
```

## 🚀 Quick Start

### Terminal 1 - Backend
```bash
cd backend
npm install
node server.js
# Listening on http://localhost:3001
```

### Terminal 2 - Frontend
```bash
cd frontend
npm install
npm run dev
# Open http://localhost:5174
```

## 📁 G-code Sample Files

**Location:** `backend/uploads/`

- **CIRCLE_PATTERN.nc** - Perfect circle drawn with 4 90° arcs
- **HEXAGON_PATTERN.nc** - Regular hexagon with 6 vertices + center circle
- **STAR_PATTERN.nc** - 5-point star with sharp angles
- **SPIRAL_PATTERN.nc** - Expanding spiral from center
- **RECTANGLE_POCKET.nc** - Multi-pass rectangular cuts with grid
- **GRID_PATTERN.nc** - 4×4 array of circular holes

## 🎯 Key Features

### Visualization
- **Real-time Drawing**: Black line traces tool path as red pointer moves
- **Arc Interpolation**: 50-point per arc for smooth curves
- **Animation Controls**: Play, Pause, Reset, Download as PNG
- **Canvas**: 700×500px white background with light grid reference

### File Upload
- Supports: `.nc`, `.gcode`, `.txt`, `.pdf`, `.dwg`
- Max size: 50MB
- G-code analysis: Line counting, command detection, warning flags

### Backend API
```
POST   /api/upload              - Upload and analyze G-code file
GET    /api/files               - List all uploaded files
GET    /api/files/:filename     - Get file content for visualization
```

### Real-time Updates
- Socket.io emits machine state every 100ms
- Supports future real CNC integration

## 📊 File Count Optimization

**Current Structure:**
- Source code: ~20 production files
- Node modules: Not counted (auto-generated, reinstall with `npm install`)
- Sample data: 6 G-code files

**To minimize size for distribution:**
```bash
# Delete node_modules before archiving
rm -rf backend/node_modules
rm -rf frontend/node_modules

# Recipient reinstalls with:
cd backend && npm install
cd frontend && npm install
```

## 🔄 Development Workflow

1. **Upload G-code** → ProgramFilesCard triggers file input
2. **Backend processes** → Analyzes file, stores with timestamp
3. **Modal opens** → Fetches file content for visualization
4. **Visualization** → Canvas draws with animation
5. **Controls** → User can play/pause/reset/download
6. **Upload new** → Upload another file without closing modal

## 🛠 Technology Stack

**Backend:**
- Express.js 4.18.2
- Socket.io 4.7.2
- Multer 1.4.5 (file upload)

**Frontend:**
- React 19.2.4
- Vite 8.0.3
- Lucide-react (icons)
- Socket.io-client 4.8.3

## 📝 Notes

- Canvas uses HTML5 2D context for path rendering
- Arc commands (G02/G03) interpolated with 50 points for smooth curves
- File paths normalized for Windows/Linux compatibility
- Real-time websocket connection for future machine integration

## 🎓 How to Test

1. Navigate to `http://localhost:5174`
2. Click "Upload File" → Select `CIRCLE_PATTERN.nc`
3. Modal appears with visualization
4. Click "Play" to see animation
5. Watch black line draw the circle as red pointer moves
6. Click "Upload New File" to test other patterns

---

**Created:** March 31, 2026  
**Last Updated:** March 31, 2026
