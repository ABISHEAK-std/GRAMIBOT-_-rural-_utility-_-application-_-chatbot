import React, { useState, useEffect } from 'react';
import Icon from '../AppIcon';
import Button from './Button';

const DocumentNavigationOverlay = ({ 
  documents = [], 
  currentDocumentIndex = 0, 
  onDocumentChange,
  onClose,
  isVisible = true,
  className = ''
}) => {
  const [zoomLevel, setZoomLevel] = useState(100);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showThumbnails, setShowThumbnails] = useState(false);

  const currentDocument = documents?.[currentDocumentIndex];

  useEffect(() => {
    const handleKeyPress = (e) => {
      if (!isVisible) return;
      
      switch (e?.key) {
        case 'ArrowLeft':
          handlePreviousDocument();
          break;
        case 'ArrowRight':
          handleNextDocument();
          break;
        case 'Escape':
          onClose?.();
          break;
        case '+': case'=':
          handleZoomIn();
          break;
        case '-':
          handleZoomOut();
          break;
        case '0':
          setZoomLevel(100);
          break;
        case 'f': case'F':
          toggleFullscreen();
          break;
        case 't': case'T':
          setShowThumbnails(!showThumbnails);
          break;
      }
    };

    if (isVisible) {
      document.addEventListener('keydown', handleKeyPress);
      return () => document.removeEventListener('keydown', handleKeyPress);
    }
  }, [isVisible, currentDocumentIndex, showThumbnails]);

  const handlePreviousDocument = () => {
    if (currentDocumentIndex > 0) {
      onDocumentChange?.(currentDocumentIndex - 1);
    }
  };

  const handleNextDocument = () => {
    if (currentDocumentIndex < documents?.length - 1) {
      onDocumentChange?.(currentDocumentIndex + 1);
    }
  };

  const handleDocumentSelect = (index) => {
    onDocumentChange?.(index);
    setShowThumbnails(false);
  };

  const handleZoomIn = () => {
    setZoomLevel(prev => Math.min(prev + 25, 300));
  };

  const handleZoomOut = () => {
    setZoomLevel(prev => Math.max(prev - 25, 25));
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  const getDocumentIcon = (type) => {
    switch (type?.toLowerCase()) {
      case 'pdf':
        return 'FileText';
      case 'image': case'jpg': case'jpeg': case'png':
        return 'Image';
      case 'doc': case'docx':
        return 'FileText';
      default:
        return 'File';
    }
  };

  if (!isVisible || !currentDocument) return null;

  return (
    <div className={`fixed inset-0 bg-black bg-opacity-90 z-50 flex flex-col ${className}`}>
      {/* Top Navigation Bar */}
      <div className="flex items-center justify-between p-4 bg-card border-b border-border">
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            iconName="X"
            iconPosition="left"
          >
            Close
          </Button>
          
          <div className="flex items-center space-x-2">
            <Icon name={getDocumentIcon(currentDocument?.type)} size={20} className="text-primary" />
            <span className="font-medium text-foreground">{currentDocument?.name}</span>
          </div>
          
          <div className="text-sm text-muted-foreground">
            {currentDocumentIndex + 1} of {documents?.length}
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {/* Document Navigation */}
          <Button
            variant="ghost"
            size="sm"
            onClick={handlePreviousDocument}
            disabled={currentDocumentIndex === 0}
            iconName="ChevronLeft"
          />
          
          <Button
            variant="ghost"
            size="sm"
            onClick={handleNextDocument}
            disabled={currentDocumentIndex === documents?.length - 1}
            iconName="ChevronRight"
          />

          <div className="w-px h-6 bg-border mx-2" />

          {/* Zoom Controls */}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleZoomOut}
            disabled={zoomLevel <= 25}
            iconName="ZoomOut"
          />
          
          <span className="text-sm text-foreground min-w-[60px] text-center">
            {zoomLevel}%
          </span>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={handleZoomIn}
            disabled={zoomLevel >= 300}
            iconName="ZoomIn"
          />

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setZoomLevel(100)}
            iconName="RotateCcw"
          />

          <div className="w-px h-6 bg-border mx-2" />

          {/* View Controls */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowThumbnails(!showThumbnails)}
            iconName="Grid3X3"
          />

          <Button
            variant="ghost"
            size="sm"
            onClick={toggleFullscreen}
            iconName={isFullscreen ? "Minimize2" : "Maximize2"}
          />
        </div>
      </div>
      {/* Document Viewer */}
      <div className="flex-1 flex">
        {/* Thumbnail Sidebar */}
        {showThumbnails && (
          <div className="w-64 bg-card border-r border-border p-4 overflow-y-auto">
            <h3 className="text-sm font-medium text-foreground mb-4">Documents</h3>
            <div className="space-y-2">
              {documents?.map((doc, index) => (
                <button
                  key={index}
                  onClick={() => handleDocumentSelect(index)}
                  className={`w-full p-3 rounded-lg text-left transition-colors ${
                    index === currentDocumentIndex
                      ? 'bg-primary text-primary-foreground'
                      : 'hover:bg-muted text-foreground'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <Icon name={getDocumentIcon(doc?.type)} size={16} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{doc?.name}</p>
                      <p className="text-xs opacity-75">{doc?.type?.toUpperCase()}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Main Document Display */}
        <div className="flex-1 flex items-center justify-center p-8 overflow-auto">
          <div 
            className="max-w-full max-h-full transition-transform duration-200"
            style={{ transform: `scale(${zoomLevel / 100})` }}
          >
            {currentDocument?.type === 'image' || 
             ['jpg', 'jpeg', 'png', 'gif']?.includes(currentDocument?.type?.toLowerCase()) ? (
              <img
                src={currentDocument?.url}
                alt={currentDocument?.name}
                className="max-w-full max-h-full object-contain shadow-lg"
                onError={(e) => {
                  e.target.src = '/assets/images/no_image.png';
                }}
              />
            ) : (
              <div className="bg-card border border-border rounded-lg p-8 shadow-lg">
                <div className="flex flex-col items-center space-y-4">
                  <Icon name={getDocumentIcon(currentDocument?.type)} size={64} className="text-muted-foreground" />
                  <div className="text-center">
                    <p className="font-medium text-foreground">{currentDocument?.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {currentDocument?.type?.toUpperCase()} Document
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    onClick={() => window.open(currentDocument?.url, '_blank')}
                    iconName="ExternalLink"
                    iconPosition="left"
                  >
                    Open in New Tab
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      {/* Bottom Status Bar */}
      <div className="flex items-center justify-between p-4 bg-card border-t border-border">
        <div className="flex items-center space-x-4 text-sm text-muted-foreground">
          <span>Use arrow keys to navigate</span>
          <span>•</span>
          <span>+/- to zoom</span>
          <span>•</span>
          <span>F for fullscreen</span>
          <span>•</span>
          <span>T for thumbnails</span>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.open(currentDocument?.url, '_blank')}
            iconName="Download"
            iconPosition="left"
          >
            Download
          </Button>
        </div>
      </div>
    </div>
  );
};

export default DocumentNavigationOverlay;