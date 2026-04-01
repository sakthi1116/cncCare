import React, { useState } from 'react';
import ProgramFilesCard from './ProgramFilesCard';
import AlarmsAlertsCard from './AlarmsAlertsCard';
import ToolManagementCard from './ToolManagementCard';
import ActivityLogCard from './ActivityLogCard';
import ProgramOutputCard from './ProgramOutputCard';
import ToolPathPreviewModal from './ToolPathPreviewModal';

const OperationsView = () => {
  const [lastUploadedFile, setLastUploadedFile] = useState(null);
  const [fileData, setFileData] = useState(null);
  const [showPreviewModal, setShowPreviewModal] = useState(false);

  const handleFileUploaded = (fileName, file) => {
    setLastUploadedFile(fileName);
    setFileData(file);
    setShowPreviewModal(true);
  };

  const handleUploadNewFromModal = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Create a simple upload without the progress bar
    const formData = new FormData();
    formData.append('file', file);
    formData.append('userName', 'User');

    fetch('http://localhost:3001/api/upload', {
      method: 'POST',
      body: formData
    })
      .then(res => res.json())
      .then(response => {
        if (response.success) {
          console.log('New file uploaded from modal:', response.file);
          handleFileUploaded(response.file.name, response.file);
        }
      })
      .catch(err => {
        console.error('Upload error:', err);
        alert('Failed to upload file');
      });

    event.target.value = '';
  };

  return (
    <>
      <div className="operations-view">
        <div className="operations-grid">
          <ProgramFilesCard 
            onFileUploaded={handleFileUploaded}
          />
          <ProgramOutputCard 
            uploadedFile={lastUploadedFile}
            analysisResult={fileData}
          />
          <AlarmsAlertsCard />
          <ToolManagementCard />
          <ActivityLogCard />
        </div>
      </div>

      <ToolPathPreviewModal
        isOpen={showPreviewModal}
        fileName={lastUploadedFile}
        analysisResult={fileData}
        onClose={() => setShowPreviewModal(false)}
        onUploadNew={handleUploadNewFromModal}
      />
    </>
  );
};

export default OperationsView;
