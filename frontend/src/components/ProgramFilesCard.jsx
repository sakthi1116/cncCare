import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';

const ProgramFilesCard = ({ onFileUploaded }) => {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [analyzing, setAnalyzing] = useState(false);
  const [uploadComplete, setUploadComplete] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [currentFileName, setCurrentFileName] = useState(null);
  const fileInputRef = useRef(null);
  const [userName, setUserName] = useState('User');

  // Connect to backend
  useEffect(() => {
    const socket = io('http://localhost:3001');
    
    // Listen for file updates
    socket.on('files-updated', (updatedFiles) => {
      setFiles(updatedFiles);
    });

    // Fetch initial files
    fetch('http://localhost:3001/api/files')
      .then(res => res.json())
      .then(data => setFiles(data))
      .catch(err => console.error('Error fetching files:', err));

    return () => socket.disconnect();
  }, []);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size
    const maxSize = 50 * 1024 * 1024; // 50MB
    if (file.size > maxSize) {
      alert('File size exceeds 50MB limit');
      return;
    }

    // Validate file type
    const allowedTypes = ['.nc', '.gcode', '.txt', '.pdf', '.dwg'];
    const fileExt = '.' + file.name.split('.').pop().toLowerCase();
    if (!allowedTypes.includes(fileExt)) {
      alert('Invalid file type. Allowed: .nc, .gcode, .txt, .pdf, .dwg');
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('userName', userName);

    try {
      const xhr = new XMLHttpRequest();

      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const percentComplete = (e.loaded / e.total) * 100;
          setUploadProgress(Math.round(percentComplete));
        }
      });

      xhr.addEventListener('load', () => {
        if (xhr.status === 200) {
          const response = JSON.parse(xhr.responseText);
          console.log('File uploaded successfully:', response);
          setCurrentFileName(response.file.name);
          setUploadProgress(0);
          setUploading(false);
          setAnalyzing(true);
          setTimeout(() => {
            setAnalyzing(false);
            setAnalysisResult(response.file.analysis);
            setUploadComplete(true);
            if (onFileUploaded) {
              // Pass the name and full file object (includes filePath)
              onFileUploaded(response.file.name, response.file);
            }
            setTimeout(() => setUploadComplete(false), 2000);
          }, 2000);
          fileInputRef.current.value = ''; // Reset input
        } else {
          alert('Upload failed');
          setUploading(false);
        }
      });

      xhr.addEventListener('error', () => {
        alert('Upload error');
        setUploading(false);
      });

      xhr.open('POST', 'http://localhost:3001/api/upload');
      xhr.send(formData);
    } catch (error) {
      console.error('Upload error:', error);
      alert('Error uploading file');
      setUploading(false);
    }
  };

  const handleDeleteFile = async (fileId) => {
    if (!window.confirm('Are you sure you want to delete this file?')) return;

    try {
      const response = await fetch(`http://localhost:3001/api/files/${fileId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        setFiles(files.filter(f => f.id !== fileId));
      } else {
        alert('Error deleting file');
      }
    } catch (error) {
      console.error('Delete error:', error);
      alert('Error deleting file');
    }
  };

  const handleExecuteFile = (fileName) => {
    alert(`Executing file: ${fileName}\n\nThis would send the G-code to the CNC machine in production.`);
  };

  return (
    <div className="card operations-card">
      <div className="card-header-flex">
        <h3 className="card-title">Program Files</h3>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <input
            type="text"
            placeholder="User name"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            style={{
              padding: '6px 10px',
              borderRadius: '4px',
              border: '1px solid #ddd',
              fontSize: '12px',
              width: '100px'
            }}
          />
          <button 
            className="upload-btn"
            onClick={handleUploadClick}
            disabled={uploading}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
            {uploading ? `Uploading (${uploadProgress}%)` : 'Upload'}
          </button>
        </div>
      </div>

      {(uploading || analyzing || uploadComplete) && (
        <div style={{ padding: '10px', background: '#f0f0f0', borderRadius: '4px', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          {uploading && (
            <>
              <div style={{ 
                height: '4px', 
                background: '#ddd', 
                borderRadius: '2px', 
                overflow: 'hidden',
                flex: 1
              }}>
                <div style={{
                  height: '100%',
                  background: '#4CAF50',
                  width: `${uploadProgress}%`,
                  transition: 'width 0.3s ease'
                }}></div>
              </div>
              <div style={{ fontSize: '12px', marginTop: '4px' }}>
                Uploading: {uploadProgress}%
              </div>
            </>
          )}
          {analyzing && (
            <>
              <span style={{ fontSize: 18, color: '#2196F3' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2196F3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" strokeDasharray="60" strokeDashoffset="20"><animate attributeName="stroke-dashoffset" values="60;0;60" dur="1.2s" repeatCount="indefinite"/></circle></svg>
              </span>
              <span style={{ fontSize: '13px', color: '#2196F3' }}>Analyzing file...</span>
            </>
          )}
          {uploadComplete && (
            <>
              <span style={{ fontSize: 20, color: '#4CAF50' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4CAF50" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
              </span>
              <span style={{ fontSize: '13px', color: '#4CAF50' }}>Completed</span>
            </>
          )}
        </div>
      )}

      {analysisResult && (
        <div style={{ padding: '12px', background: '#f5f5f5', borderRadius: '4px', marginBottom: '10px', border: '1px solid #ddd' }}>
          <div style={{ fontSize: '13px', fontWeight: 'bold', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span>📊 File Analysis</span>
            <span style={{ fontSize: '11px', color: analysisResult.isValid ? '#4CAF50' : '#f44336', marginLeft: 'auto' }}>
              {analysisResult.isValid ? '✓ Valid G-code' : '⚠ Invalid G-code'}
            </span>
          </div>
          
          <div style={{ fontSize: '12px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '8px' }}>
            <div style={{ padding: '6px', background: 'white', borderRadius: '3px' }}>
              <div style={{ color: '#999', fontSize: '11px' }}>Total Lines</div>
              <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#333' }}>{analysisResult.totalLines}</div>
            </div>
            <div style={{ padding: '6px', background: 'white', borderRadius: '3px' }}>
              <div style={{ color: '#999', fontSize: '11px' }}>Code Lines</div>
              <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#2196F3' }}>{analysisResult.codeLines}</div>
            </div>
            <div style={{ padding: '6px', background: 'white', borderRadius: '3px' }}>
              <div style={{ color: '#999', fontSize: '11px' }}>Comments</div>
              <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#666' }}>{analysisResult.commentLines}</div>
            </div>
          </div>

          {analysisResult.warnings.length > 0 && (
            <div style={{ marginTop: '8px', padding: '6px', background: '#fff3cd', borderRadius: '3px', fontSize: '11px' }}>
              <div style={{ fontWeight: 'bold', color: '#856404', marginBottom: '4px' }}>Warnings:</div>
              <ul style={{ margin: '0', paddingLeft: '16px', color: '#856404' }}>
                {analysisResult.warnings.map((w, i) => <li key={i}>{w}</li>)}
              </ul>
            </div>
          )}

          <button
            onClick={() => setAnalysisResult(null)}
            style={{
              marginTop: '8px',
              width: '100%',
              padding: '6px',
              background: '#e0e0e0',
              border: 'none',
              borderRadius: '3px',
              cursor: 'pointer',
              fontSize: '11px',
              color: '#333'
            }}
          >
            Close Analysis
          </button>
        </div>
      )}
      
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileSelect}
        style={{ display: 'none' }}
        accept=".nc,.gcode,.txt,.pdf,.dwg"
      />

      <div className="file-list">
        {files.length === 0 ? (
          <div style={{ padding: '20px', textAlign: 'center', color: '#999' }}>
            No files uploaded yet
          </div>
        ) : (
          files.map((file) => (
            <div key={file.id} className="list-item" style={{ padding: '12px', borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1 }}>
                <div className="item-icon file-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                </div>
                <div className="item-details">
                  <div className="item-name">{file.name}</div>
                  <div className="item-meta">{file.size} • {file.date} • By {file.uploadedBy}</div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <div className={`status-tag ${file.status}`}>
                  {file.status}
                </div>
                <button
                  onClick={() => handleExecuteFile(file.name)}
                  style={{
                    padding: '4px 8px',
                    background: '#2196F3',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '12px'
                  }}
                  title="Execute on machine"
                >
                  Run
                </button>
                <button
                  onClick={() => handleDeleteFile(file.id)}
                  style={{
                    padding: '4px 8px',
                    background: '#f44336',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '12px'
                  }}
                  title="Delete file"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ProgramFilesCard;
