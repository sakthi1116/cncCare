import React, { useEffect, useState, useRef } from 'react';
import { X, Play, Pause, RotateCcw, Download, Maximize2 } from 'lucide-react';
import ToolPathSimulation from './ToolPathSimulation';

const ToolPathPreviewModal = ({ isOpen, fileName, analysisResult, onClose, onUploadNew }) => {
  const [fileContent, setFileContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen || !analysisResult?.filePath) {
      setLoading(true);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    
    console.log('Modal opened with analysisResult:', analysisResult);
    console.log('Fetching file:', analysisResult.filePath);
    
    const url = `http://localhost:3001/api/files/${encodeURIComponent(analysisResult.filePath)}`;
    console.log('Full URL:', url);
    
    fetch(url)
      .then(res => {
        console.log('Response status:', res.status);
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}: ${res.statusText}`);
        }
        return res.json();
      })
      .then(data => {
        console.log('File content received:', data.content?.length, 'bytes');
        if (!data.content) {
          throw new Error('No content in response');
        }
        setFileContent(data.content);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching file:', err);
        setError(err.message || 'Failed to load file');
        setLoading(false);
      });
  }, [isOpen, analysisResult]);

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.85)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
      backdropFilter: 'blur(2px)'
    }}>
      <div style={{
        background: '#fff',
        borderRadius: '8px',
        width: '90%',
        maxWidth: '1000px',
        maxHeight: '90vh',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
        overflow: 'hidden'
      }}>
        {/* Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '16px 20px',
          backgroundColor: '#f8f9fa',
          borderBottom: '1px solid #e0e0e0'
        }}>
          <div>
            <h2 style={{ margin: '0 0 4px 0', fontSize: '18px', fontWeight: '600', color: '#333' }}>
              📐 Tool Path Preview
            </h2>
            <p style={{ margin: 0, fontSize: '12px', color: '#666' }}>
              {fileName}
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '24px',
              cursor: 'pointer',
              color: '#666',
              padding: '0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '32px',
              height: '32px',
              borderRadius: '4px',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.target.style.background = '#e0e0e0';
              e.target.style.color = '#333';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'none';
              e.target.style.color = '#666';
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div style={{
          flex: 1,
          overflow: 'auto',
          padding: '20px',
          backgroundColor: '#fafafa',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center'
        }}>
        {loading ? (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              gap: '16px'
            }}>
              <div style={{
                width: '50px',
                height: '50px',
                border: '4px solid #e0e0e0',
                borderTop: '4px solid #2196F3',
                borderRadius: '50%',
                animation: 'spin 1s linear infinite'
              }}>
                <style>{`
                  @keyframes spin {
                    to { transform: rotate(360deg); }
                  }
                `}</style>
              </div>
              <p style={{ color: '#666', fontSize: '14px' }}>Loading tool path...</p>
            </div>
          ) : error ? (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              color: '#ff6b6b',
              gap: '12px'
            }}>
              <p style={{ fontSize: '16px', fontWeight: '500' }}>❌ Error: {error}</p>
              <p style={{ fontSize: '12px', color: '#999' }}>File: {analysisResult?.filePath}</p>
              <p style={{ fontSize: '11px', color: '#999', marginTop: '8px' }}>Please try uploading again</p>
            </div>
          ) : fileContent ? (
            <div style={{
              width: '100%',
              display: 'flex',
              justifyContent: 'center'
            }}>
              <ToolPathSimulation fileContent={fileContent} fileName={fileName} />
            </div>
          ) : (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              color: '#ff6b6b'
            }}>
              <p style={{ fontSize: '16px', fontWeight: '500' }}>❌ No content</p>
              <p style={{ fontSize: '12px', color: '#999' }}>The file appears to be empty</p>
            </div>
          )}
        </div>

        {/* Footer with Info */}
        {analysisResult && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr 1fr',
            gap: '12px',
            padding: '16px 20px',
            backgroundColor: '#f0f0f0',
            borderTop: '1px solid #e0e0e0',
            fontSize: '12px'
          }}>
            <div>
              <span style={{ color: '#666' }}>Code Lines:</span>
              <div style={{ fontWeight: '600', color: '#2196F3' }}>{analysisResult.analysis?.codeLines || 0}</div>
            </div>
            <div>
              <span style={{ color: '#666' }}>Status:</span>
              <div style={{ fontWeight: '600', color: '#4CAF50' }}>✓ Valid</div>
            </div>
            <div>
              <span style={{ color: '#666' }}>Total Lines:</span>
              <div style={{ fontWeight: '600', color: '#333' }}>{analysisResult.analysis?.totalLines || 0}</div>
            </div>
            <div>
              <span style={{ color: '#666' }}>Comments:</span>
              <div style={{ fontWeight: '600', color: '#F57C00' }}>{analysisResult.analysis?.commentLines || 0}</div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div style={{
          display: 'flex',
          gap: '10px',
          padding: '12px 20px',
          backgroundColor: '#fff',
          borderTop: '1px solid #e0e0e0',
          flexWrap: 'wrap'
        }}>
          <button
            onClick={onClose}
            style={{
              flex: '1 1 auto',
              minWidth: '120px',
              padding: '10px 16px',
              backgroundColor: '#f0f0f0',
              border: '1px solid #ddd',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              color: '#333',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = '#e0e0e0';
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = '#f0f0f0';
            }}
          >
            Close Preview
          </button>

          <button
            onClick={() => {
              fileInputRef.current?.click();
            }}
            style={{
              flex: '1 1 auto',
              minWidth: '120px',
              padding: '10px 16px',
              backgroundColor: '#FF9800',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '600',
              color: 'white',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = '#F57C00';
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = '#FF9800';
            }}
          >
            📁 Upload New File
          </button>

          <button
            onClick={() => {
              alert('Ready to execute! Click the Run button in the Operations Details panel to start machining.');
              onClose();
            }}
            style={{
              flex: '1 1 auto',
              minWidth: '120px',
              padding: '10px 16px',
              backgroundColor: '#4CAF50',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '600',
              color: 'white',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = '#45a049';
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = '#4CAF50';
            }}
          >
            ✓ Ready to Execute
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".nc,.gcode,.txt"
            style={{ display: 'none' }}
            onChange={(e) => {
              if (onUploadNew) {
                onUploadNew(e);
              }
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default ToolPathPreviewModal;
