import React, { useState, useRef } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const DocumentUploadZone = ({ onFilesUpload, acceptedTypes, maxFileSize, className = '', requiredDocuments = [] }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e?.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e?.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e?.preventDefault();
    setIsDragOver(false);
    const files = Array.from(e?.dataTransfer?.files);
    handleFileUpload(files);
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e?.target?.files);
    handleFileUpload(files);
  };

  const handleFileUpload = async (files) => {
    setIsUploading(true);
    
    // Simulate upload process
    setTimeout(() => {
      onFilesUpload(files);
      setIsUploading(false);
      if (fileInputRef?.current) {
        fileInputRef.current.value = '';
      }
    }, 1500);
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i))?.toFixed(2)) + ' ' + sizes?.[i];
  };

  return (
    <div className={`${className}`}>
      {/* Desktop Upload Zone */}
      <div className="hidden md:block">
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 ${
            isDragOver
              ? 'border-primary bg-primary/5 scale-105' :'border-border hover:border-primary/50 hover:bg-muted/50'
          } ${isUploading ? 'pointer-events-none opacity-75' : ''}`}
        >
          {isUploading ? (
            <div className="space-y-4">
              <div className="animate-spin mx-auto">
                <Icon name="Loader2" size={48} className="text-primary" />
              </div>
              <p className="text-lg font-medium text-foreground">Uploading documents...</p>
              <div className="w-full bg-muted rounded-full h-2">
                <div className="bg-primary h-2 rounded-full animate-pulse" style={{ width: '60%' }} />
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                <Icon name="Upload" size={32} className="text-primary" />
              </div>
              <div>
                <p className="text-lg font-medium text-foreground mb-2">
                  Drag and drop your documents here
                </p>
                <p className="text-muted-foreground mb-4">
                  or click to browse files from your computer
                </p>
                
                {/* Show required documents if available */}
                {requiredDocuments && requiredDocuments.length > 0 && (
                  <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <h4 className="font-medium text-blue-800 mb-2 text-sm">
                      📋 Required Documents for this Request:
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {requiredDocuments.map((docType, index) => (
                        <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                          {docType}
                        </span>
                      ))}
                    </div>
                    <p className="text-xs text-blue-600 mt-2">
                      Please upload all required documents to proceed with your request.
                    </p>
                  </div>
                )}
              </div>
              <Button
                variant="outline"
                onClick={() => fileInputRef?.current?.click()}
                iconName="FolderOpen"
                iconPosition="left"
              >
                Browse Files
              </Button>
            </div>
          )}
          
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept={acceptedTypes}
            onChange={handleFileSelect}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
        </div>
      </div>
      {/* Mobile Upload Options */}
      <div className="md:hidden space-y-4">
        <div className="bg-card border border-border rounded-xl p-6 text-center">
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
            <Icon name="Upload" size={32} className="text-primary" />
          </div>
          <h3 className="text-lg font-medium text-foreground mb-2">Upload Documents</h3>
          <p className="text-muted-foreground mb-6">
            Choose how you'd like to add your documents
          </p>
          
          <div className="grid grid-cols-2 gap-4">
            <Button
              variant="outline"
              fullWidth
              onClick={() => fileInputRef?.current?.click()}
              iconName="Camera"
              iconPosition="left"
              disabled={isUploading}
            >
              Camera
            </Button>
            <Button
              variant="outline"
              fullWidth
              onClick={() => fileInputRef?.current?.click()}
              iconName="Image"
              iconPosition="left"
              disabled={isUploading}
            >
              Gallery
            </Button>
          </div>
          
          <div className="mt-4">
            <Button
              variant="ghost"
              fullWidth
              onClick={() => fileInputRef?.current?.click()}
              iconName="FolderOpen"
              iconPosition="left"
              disabled={isUploading}
            >
              Browse Files
            </Button>
          </div>
          
          {isUploading && (
            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-center space-x-2">
                <Icon name="Loader2" size={16} className="text-primary animate-spin" />
                <span className="text-sm text-foreground">Uploading...</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div className="bg-primary h-2 rounded-full animate-pulse" style={{ width: '60%' }} />
              </div>
            </div>
          )}
        </div>
        
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept={acceptedTypes}
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>
      {/* File Requirements */}
      <div className="mt-6 bg-muted/50 rounded-lg p-4">
        <h4 className="text-sm font-medium text-foreground mb-2">File Requirements:</h4>
        <ul className="text-sm text-muted-foreground space-y-1">
          <li className="flex items-center space-x-2">
            <Icon name="Check" size={14} className="text-success" />
            <span>Supported formats: PDF, JPG, PNG, DOC, DOCX</span>
          </li>
          <li className="flex items-center space-x-2">
            <Icon name="Check" size={14} className="text-success" />
            <span>Maximum file size: {formatFileSize(maxFileSize)}</span>
          </li>
          <li className="flex items-center space-x-2">
            <Icon name="Check" size={14} className="text-success" />
            <span>Clear, readable documents only</span>
          </li>
          <li className="flex items-center space-x-2">
            <Icon name="Check" size={14} className="text-success" />
            <span>All pages must be included</span>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default DocumentUploadZone;