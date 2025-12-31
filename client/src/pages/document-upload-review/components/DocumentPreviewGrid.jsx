import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Image from '../../../components/AppImage';

const DocumentPreviewGrid = ({ documents, onRemoveDocument, onViewDocument, onReorderDocuments, className = '' }) => {
  const [draggedIndex, setDraggedIndex] = useState(null);

  const getDocumentIcon = (type) => {
    const fileType = type?.toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif', 'webp']?.includes(fileType)) return 'Image';
    if (fileType === 'pdf') return 'FileText';
    if (['doc', 'docx']?.includes(fileType)) return 'FileText';
    return 'File';
  };

  const getValidationStatus = (document) => {
    // Mock validation logic
    if (document?.size > 10 * 1024 * 1024) return 'error';
    if (document?.name?.includes('blur') || document?.name?.includes('dark')) return 'warning';
    return 'success';
  };

  const getValidationMessage = (status) => {
    switch (status) {
      case 'error':
        return 'File too large or invalid format';
      case 'warning':
        return 'Image quality may be improved';
      case 'success':
        return 'Document validated successfully';
      default:
        return '';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'error':
        return 'XCircle';
      case 'warning':
        return 'AlertTriangle';
      case 'success':
        return 'CheckCircle';
      default:
        return 'Clock';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'error':
        return 'text-error';
      case 'warning':
        return 'text-warning';
      case 'success':
        return 'text-success';
      default:
        return 'text-muted-foreground';
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i))?.toFixed(2)) + ' ' + sizes?.[i];
  };

  const handleDragStart = (e, index) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e?.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e, dropIndex) => {
    e?.preventDefault();
    if (draggedIndex !== null && draggedIndex !== dropIndex) {
      const newDocuments = [...documents];
      const draggedDoc = newDocuments?.[draggedIndex];
      newDocuments?.splice(draggedIndex, 1);
      newDocuments?.splice(dropIndex, 0, draggedDoc);
      onReorderDocuments(newDocuments);
    }
    setDraggedIndex(null);
  };

  if (documents?.length === 0) {
    return (
      <div className={`bg-muted/30 border border-dashed border-border rounded-xl p-8 text-center ${className}`}>
        <Icon name="FileX" size={48} className="text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground">No documents uploaded yet</p>
      </div>
    );
  }

  return (
    <div className={`${className}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-foreground">
          Uploaded Documents ({documents?.length})
        </h3>
        <Button
          variant="ghost"
          size="sm"
          iconName="RotateCcw"
          iconPosition="left"
        >
          Reorder
        </Button>
      </div>
      {/* Desktop Grid View */}
      <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {documents?.map((document, index) => {
          const status = getValidationStatus(document);
          const isImage = ['jpg', 'jpeg', 'png', 'gif', 'webp']?.includes(document?.type?.toLowerCase());
          
          return (
            <div
              key={index}
              draggable
              onDragStart={(e) => handleDragStart(e, index)}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, index)}
              className={`bg-card border border-border rounded-lg p-4 transition-all duration-200 hover:shadow-md cursor-move ${
                draggedIndex === index ? 'opacity-50 scale-95' : ''
              }`}
            >
              {/* Document Preview */}
              <div className="relative mb-3">
                <div 
                  className="aspect-square bg-muted rounded-lg flex items-center justify-center overflow-hidden cursor-pointer hover:bg-muted/80 transition-colors"
                  onClick={() => onViewDocument(index)}
                >
                  {isImage ? (
                    <Image
                      src={document?.preview || '/assets/images/no_image.png'}
                      alt={document?.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Icon name={getDocumentIcon(document?.type)} size={48} className="text-muted-foreground" />
                  )}
                </div>
                
                {/* Status Badge */}
                <div className={`absolute top-2 right-2 w-6 h-6 rounded-full bg-card border-2 border-card flex items-center justify-center ${getStatusColor(status)}`}>
                  <Icon name={getStatusIcon(status)} size={14} />
                </div>
                
                {/* Remove Button */}
                <button
                  onClick={() => onRemoveDocument(index)}
                  className="absolute top-2 left-2 w-6 h-6 bg-error text-error-foreground rounded-full flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"
                >
                  <Icon name="X" size={12} />
                </button>
              </div>
              {/* Document Info */}
              <div className="space-y-2">
                <h4 className="font-medium text-foreground text-sm truncate" title={document?.name}>
                  {document?.name}
                </h4>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{document?.type?.toUpperCase()}</span>
                  <span>{formatFileSize(document?.size)}</span>
                </div>
                <div className={`text-xs ${getStatusColor(status)} flex items-center space-x-1`}>
                  <Icon name={getStatusIcon(status)} size={12} />
                  <span>{getValidationMessage(status)}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {/* Mobile List View */}
      <div className="md:hidden space-y-3">
        {documents?.map((document, index) => {
          const status = getValidationStatus(document);
          const isImage = ['jpg', 'jpeg', 'png', 'gif', 'webp']?.includes(document?.type?.toLowerCase());
          
          return (
            <div
              key={index}
              className="bg-card border border-border rounded-lg p-4"
            >
              <div className="flex items-center space-x-4">
                {/* Thumbnail */}
                <div 
                  className="w-16 h-16 bg-muted rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0 cursor-pointer"
                  onClick={() => onViewDocument(index)}
                >
                  {isImage ? (
                    <Image
                      src={document?.preview || '/assets/images/no_image.png'}
                      alt={document?.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Icon name={getDocumentIcon(document?.type)} size={24} className="text-muted-foreground" />
                  )}
                </div>

                {/* Document Info */}
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-foreground text-sm truncate mb-1">
                    {document?.name}
                  </h4>
                  <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
                    <span>{document?.type?.toUpperCase()}</span>
                    <span>{formatFileSize(document?.size)}</span>
                  </div>
                  <div className={`text-xs ${getStatusColor(status)} flex items-center space-x-1`}>
                    <Icon name={getStatusIcon(status)} size={12} />
                    <span>{getValidationMessage(status)}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col space-y-2">
                  <button
                    onClick={() => onViewDocument(index)}
                    className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors"
                  >
                    <Icon name="Eye" size={16} />
                  </button>
                  <button
                    onClick={() => onRemoveDocument(index)}
                    className="p-2 text-error hover:bg-error/10 rounded-lg transition-colors"
                  >
                    <Icon name="Trash2" size={16} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {/* Enhancement Suggestions */}
      {documents?.some(doc => getValidationStatus(doc) === 'warning') && (
        <div className="mt-6 bg-warning/10 border border-warning/20 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <Icon name="Lightbulb" size={20} className="text-warning flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-medium text-foreground mb-2">Document Quality Tips</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Ensure documents are well-lit and clearly visible</li>
                <li>• Avoid shadows and glare on the document</li>
                <li>• Keep the document flat and properly aligned</li>
                <li>• Use high resolution for better text recognition</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentPreviewGrid;