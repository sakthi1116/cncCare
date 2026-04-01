const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(express.json());

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + file.originalname;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
  fileFilter: (req, file, cb) => {
    const allowedExtensions = ['.nc', '.gcode', '.txt', '.pdf', '.dwg'];
    const fileExt = path.extname(file.originalname).toLowerCase();
    if (allowedExtensions.includes(fileExt)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
  }
});

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Store uploaded files data
let uploadedFiles = [
  { id: 1, name: 'PART_001.nc', size: '24 KB', date: '2026-03-24 10:30', status: 'ready', uploadedBy: 'System' },
  { id: 2, name: 'DRILL_CYCLE_A.nc', size: '18 KB', date: '2026-03-24 09:15', status: 'completed', uploadedBy: 'System' },
  { id: 3, name: 'FACE_MILL_B.nc', size: '32 KB', date: '2026-03-23 16:45', status: 'ready', uploadedBy: 'System' },
  { id: 4, name: 'BORE_PATTERN.nc', size: '15 KB', date: '2026-03-23 14:20', status: 'ready', uploadedBy: 'System' },
  { id: 5, name: 'THREAD_MILL_C.nc', size: '21 KB', date: '2026-03-22 11:30', status: 'completed', uploadedBy: 'System' },
];

// Activity log
let activityLog = [
  { type: 'upload', message: 'System initialized with default files', timestamp: '2026-03-24 08:00' }
];

// File upload endpoint
app.post('/api/upload', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const fileSizeKB = (req.file.size / 1024).toFixed(2);
  
  // Read file content for analysis
  const fileContent = fs.readFileSync(req.file.path, 'utf8');
  const lines = fileContent.split('\n').filter(line => line.trim().length > 0);
  const codeLines = lines.filter(line => !line.trim().startsWith(';'));
  
  // Analysis
  const analysis = {
    totalLines: lines.length,
    codeLines: codeLines.length,
    commentLines: lines.length - codeLines.length,
    isValid: /^[GMS]\d+/i.test(fileContent),
    preview: lines.slice(0, 5).join('\n'),
    warnings: []
  };
  
  // Check for common issues
  if (!fileContent.includes('G90') && !fileContent.includes('G91')) {
    analysis.warnings.push('Missing G90/G91 positioning mode');
  }
  if (!fileContent.includes('M3') && !fileContent.includes('M5')) {
    analysis.warnings.push('No spindle control commands found');
  }
  if (codeLines.length === 0) {
    analysis.warnings.push('No G-code commands found');
  }
  
  const newFile = {
    id: uploadedFiles.length + 1,
    name: req.file.originalname,
    size: `${fileSizeKB} KB`,
    date: new Date().toLocaleString(),
    status: 'ready',
    uploadedBy: req.body.userName || 'User',
    filePath: req.file.filename,
    analysis: analysis
  };

  uploadedFiles.push(newFile);

  // Add to activity log
  activityLog.unshift({
    type: 'upload',
    message: `File uploaded: ${req.file.originalname} by ${newFile.uploadedBy}`,
    timestamp: new Date().toLocaleString()
  });

  // Emit update to all connected clients
  io.emit('files-updated', uploadedFiles);
  io.emit('activity-log-updated', activityLog);

  res.json({ success: true, file: newFile });
});

// Get all uploaded files
app.get('/api/files', (req, res) => {
  res.json(uploadedFiles);
});

// Get file content endpoint
app.get('/api/files/:filename', (req, res) => {
  const filename = req.params.filename;
  const filePath = path.resolve(path.join(uploadsDir, filename));
  const normalizedUploadsDir = path.resolve(uploadsDir);
  
  console.log('File request:', filename);
  console.log('Full path:', filePath);
  console.log('Uploads dir:', normalizedUploadsDir);
  
  // Security: prevent directory traversal
  if (!filePath.startsWith(normalizedUploadsDir)) {
    console.log('Access denied - path traversal attempt');
    return res.status(403).json({ error: 'Access denied' });
  }
  
  fs.readFile(filePath, 'utf8', (err, data) => {
    if (err) {
      console.log('File read error:', err.message);
      return res.status(404).json({ error: 'File not found: ' + err.message });
    }
    console.log('File read successfully:', data.length, 'bytes');
    res.json({ content: data });
  });
});

// Get activity log
app.get('/api/activity-log', (req, res) => {
  res.json(activityLog);
});

// Delete file endpoint
app.delete('/api/files/:id', (req, res) => {
  const fileId = parseInt(req.params.id);
  const fileIndex = uploadedFiles.findIndex(f => f.id === fileId);

  if (fileIndex === -1) {
    return res.status(404).json({ error: 'File not found' });
  }

  const deletedFile = uploadedFiles[fileIndex];
  uploadedFiles.splice(fileIndex, 1);

  activityLog.unshift({
    type: 'delete',
    message: `File deleted: ${deletedFile.name}`,
    timestamp: new Date().toLocaleString()
  });

  io.emit('files-updated', uploadedFiles);
  io.emit('activity-log-updated', activityLog);

  res.json({ success: true });
});

let machineState = {
  status: 'Running', // Running, Paused, Stopped
  axes: {
    X: { position: 125.456, velocity: 2500, load: 45 },
    Y: { position: 87.234, velocity: 2200, load: 38 },
    Z: { position: 45.123, velocity: 1800, load: 52 }
  },
  spindle: {
    load: 69,
    vibration: 2.1,
    temp: 44
  },
  coolant: {
    isOn: true,
    level: 28,
    flowRate: 3.5
  }
};

function jiggle(val, amount = 0.5, min = 0, max = 100) {
  const change = (Math.random() * amount * 2) - amount;
  let newVal = val + change;
  if (newVal < min) newVal = min;
  if (newVal > max) newVal = max;
  return newVal;
}

setInterval(() => {
  if (machineState.status === 'Running') {
    // Simulate slight movements
    machineState.axes.X.position = jiggle(machineState.axes.X.position, 0.1, 0, 500);
    machineState.axes.Y.position = jiggle(machineState.axes.Y.position, 0.1, 0, 500);
    machineState.axes.Z.position = jiggle(machineState.axes.Z.position, 0.1, 0, 500);

    machineState.axes.X.velocity = jiggle(machineState.axes.X.velocity, 50, 0, 5000);
    machineState.axes.Y.velocity = jiggle(machineState.axes.Y.velocity, 50, 0, 5000);
    machineState.axes.Z.velocity = jiggle(machineState.axes.Z.velocity, 50, 0, 5000);

    machineState.axes.X.load = jiggle(machineState.axes.X.load, 2, 0, 100);
    machineState.axes.Y.load = jiggle(machineState.axes.Y.load, 2, 0, 100);
    machineState.axes.Z.load = jiggle(machineState.axes.Z.load, 2, 0, 100);

    machineState.spindle.load = jiggle(machineState.spindle.load, 3, 0, 100);
    machineState.spindle.vibration = jiggle(machineState.spindle.vibration, 0.2, 0, 10);
    machineState.spindle.temp = jiggle(machineState.spindle.temp, 0.5, 20, 100);

    if (machineState.coolant.isOn) {
      machineState.coolant.level = jiggle(machineState.coolant.level, 0.1, 0, 100);
      machineState.coolant.flowRate = jiggle(machineState.coolant.flowRate, 0.1, 0, 10);
    } else {
      machineState.coolant.flowRate = 0;
    }
  }

  io.emit('machine-state', machineState);
}, 1000); // Send updates every 1 second

// For handling commands from the frontend
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  socket.emit('machine-state', machineState);

  socket.on('set-status', (status) => {
    if (['Running', 'Paused', 'Stopped'].includes(status)) {
      machineState.status = status;
      io.emit('machine-state', machineState);
    }
  });

  socket.on('toggle-coolant', (isOn) => {
    machineState.coolant.isOn = isOn;
    io.emit('machine-state', machineState);
  });

  socket.on('reset-machine', () => {
    machineState.status = 'Running';
    machineState.axes = {
      X: { position: 125.456, velocity: 2500, load: 45 },
      Y: { position: 87.234, velocity: 2200, load: 38 },
      Z: { position: 45.123, velocity: 1800, load: 52 }
    };
    machineState.spindle = { load: 69, vibration: 2.1, temp: 44 };
    machineState.coolant = { isOn: true, level: 28, flowRate: 3.5 };
    io.emit('machine-state', machineState);
  });

  socket.on('emergency-stop', () => {
    machineState.status = 'Stopped';
    machineState.axes.X.velocity = 0;
    machineState.axes.Y.velocity = 0;
    machineState.axes.Z.velocity = 0;
    machineState.spindle.load = 0;
    machineState.coolant.isOn = false;
    machineState.coolant.flowRate = 0;
    io.emit('machine-state', machineState);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

const PORT = 3001;
server.listen(PORT, () => {
  console.log(`Simulated CNC backend running on port ${PORT}`);
});
