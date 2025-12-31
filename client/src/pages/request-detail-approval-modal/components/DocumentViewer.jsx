import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Image from '../../../components/AppImage';

const DocumentViewer = ({ documents = [] }) => {
  const [selectedDocument, setSelectedDocument] = useState(0);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [annotations, setAnnotations] = useState({});

  const currentDocument = documents?.[selectedDocument];

  const getDocumentIcon = (type) => {
    const iconMap = {
      'pdf': 'FileText',
      'image': 'Image',
      'jpg': 'Image',
      'jpeg': 'Image',
      'png': 'Image',
      'doc': 'FileText',
      'docx': 'FileText',
      'txt': 'FileText'
    };
    return iconMap?.[type?.toLowerCase()] || 'File';
  };

  const handleZoomIn = () => {
    setZoomLevel(prev => Math.min(prev + 25, 300));
  };

  const handleZoomOut = () => {
    setZoomLevel(prev => Math.max(prev - 25, 25));
  };

  const handleDownload = (document) => {
    const link = document?.createElement('a');
    link.href = document?.url;
    link.download = document?.name;
    link?.click();
  };

  const handleAddAnnotation = (docIndex) => {
    const note = prompt('Add a note for this document:');
    if (note) {
      setAnnotations(prev => ({
        ...prev,
        [docIndex]: [...(prev?.[docIndex] || []), {
          id: Date.now(),
          note,
          timestamp: new Date(),
          author: 'Current Official'
        }]
      }));
    }
  };

  if (!documents || documents?.length === 0) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <Icon name="FileX" size={48} className="text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">No Documents Attached</h3>
          <p className="text-muted-foreground">This request doesn't have any supporting documents.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full">
      {/* Document List Sidebar */}
      <div className="w-80 border-r border-border bg-muted/30 overflow-y-auto">
        <div className="p-4">
          <h3 className="text-sm font-medium text-foreground mb-4">
            Documents ({documents?.length})
          </h3>
          <div className="space-y-2">
            {documents?.map((doc, index) => (
              <button
                key={index}
                onClick={() => setSelectedDocument(index)}
                className={`w-full p-3 rounded-lg text-left transition-colors ${
                  index === selectedDocument
                    ? 'bg-primary text-primary-foreground'
                    : 'hover:bg-muted text-foreground'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Icon name={getDocumentIcon(doc?.type)} size={20} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{doc?.name}</p>
                    <p className="text-xs opacity-75">
                      {doc?.type?.toUpperCase()} • {doc?.size || 'Unknown size'}
                    </p>
                  </div>
                </div>
                {annotations?.[index] && annotations?.[index]?.length > 0 && (
                  <div className="mt-2 flex items-center space-x-1">
                    <Icon name="MessageSquare" size={12} />
                    <span className="text-xs">{annotations?.[index]?.length} note(s)</span>
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
      {/* Document Viewer */}
      <div className="flex-1 flex flex-col">
        {/* Viewer Controls */}
        <div className="flex items-center justify-between p-4 border-b border-border bg-card">
          <div className="flex items-center space-x-4">
            <h4 className="font-medium text-foreground">{currentDocument?.name}</h4>
            <span className="text-sm text-muted-foreground">
              {selectedDocument + 1} of {documents?.length}
            </span>
          </div>

          <div className="flex items-center space-x-2">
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
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleAddAnnotation(selectedDocument)}
              iconName="MessageSquare"
            />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleDownload(currentDocument)}
              iconName="Download"
            />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsFullscreen(!isFullscreen)}
              iconName={isFullscreen ? "Minimize2" : "Maximize2"}
            />
          </div>
        </div>

        {/* Document Display */}
        <div className="flex-1 overflow-auto bg-gray-100 p-4">
          <div className="flex items-center justify-center min-h-full">
            {currentDocument?.type === 'image' || 
             ['jpg', 'jpeg', 'png', 'gif']?.includes(currentDocument?.type?.toLowerCase()) ? (
              <div 
                className="transition-transform duration-200 shadow-lg"
                style={{ transform: `scale(${zoomLevel / 100})` }}
              >
                <Image
                  src={currentDocument?.url}
                  alt={currentDocument?.name}
                  className="max-w-full max-h-full object-contain bg-white rounded-lg"
                />
              </div>
            ) : (
              <div className="bg-card border border-border rounded-lg p-8 shadow-lg max-w-md">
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

        {/* Annotations Panel */}
        {annotations?.[selectedDocument] && annotations?.[selectedDocument]?.length > 0 && (
          <div className="border-t border-border bg-card p-4">
            <h4 className="text-sm font-medium text-foreground mb-3">Official Notes</h4>
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {annotations?.[selectedDocument]?.map((annotation) => (
                <div key={annotation?.id} className="bg-muted rounded-lg p-3">
                  <p className="text-sm text-foreground">{annotation?.note}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {annotation?.author} • {annotation?.timestamp?.toLocaleString('en-IN')}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DocumentViewer;