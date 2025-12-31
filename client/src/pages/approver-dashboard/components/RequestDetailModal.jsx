import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';

const RequestDetailModal = ({ request, isOpen, onClose, onApprove, onReject }) => {
  const [comments, setComments] = useState('');
  const [activeTab, setActiveTab] = useState('details');
  const [selectedDocument, setSelectedDocument] = useState(null);

  if (!isOpen || !request) return null;



  // Get real documents from request data
  const getRealDocuments = () => {
    if (!request?.originalData?.files || request.originalData.files.length === 0) {
      return [];
    }

    return request.originalData.files.map((file, index) => {
      // Construct proper file URL - try multiple common patterns
      let fileUrl = file.fileUrl || file.url || file.path;
      
      if (fileUrl && !fileUrl.startsWith('http')) {
        // Remove leading slash if present
        const cleanPath = fileUrl.startsWith('/') ? fileUrl.substring(1) : fileUrl;
        
        // Try different common backend file serving patterns
        const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
        
        // Common patterns: /uploads/, /files/, /api/files/, /static/, direct path
        const possibleUrls = [
          `${baseUrl}/uploads/${cleanPath}`,
          `${baseUrl}/files/${cleanPath}`,
          `${baseUrl}/api/files/${cleanPath}`,
          `${baseUrl}/static/${cleanPath}`,
          `${baseUrl}/${cleanPath}`
        ];
        
        // For now, use the uploads pattern (most common)
        fileUrl = possibleUrls[0];
      }

      return {
        id: file._id || index + 1,
        name: file.fileName || file.originalName || `Document_${index + 1}`,
        type: file.fileType?.includes('pdf') || file.fileName?.toLowerCase().endsWith('.pdf') ? 'pdf' : 'image',
        size: file.fileSize ? `${(file.fileSize / (1024 * 1024)).toFixed(1)} MB` : 'Unknown size',
        uploadDate: file.uploadedAt || request.originalData.createdAt || new Date().toISOString(),
        url: fileUrl || '/assets/images/no_image.png',
        originalFile: file // Keep reference to original file data
      };
    });
  };

  const realDocuments = getRealDocuments();

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-warning text-warning-foreground';
      case 'in-progress':
        return 'bg-primary text-primary-foreground';
      case 'approved':
        return 'bg-success text-success-foreground';
      case 'rejected':
        return 'bg-error text-error-foreground';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent':
        return 'text-error';
      case 'high':
        return 'text-warning';
      case 'medium':
        return 'text-primary';
      case 'low':
        return 'text-muted-foreground';
      default:
        return 'text-muted-foreground';
    }
  };

  const getUtilityIcon = (category) => {
    switch (category) {
      case 'water':
        return 'Droplets';
      case 'electricity':
        return 'Zap';
      case 'gas':
        return 'Flame';
      case 'sanitation':
        return 'Trash2';
      case 'documents':
        return 'FileText';
      case 'facilities':
        return 'Building';
      default:
        return 'HelpCircle';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString)?.toLocaleString('en-IN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleApprove = () => {
    onApprove?.(request?.id, comments);
    setComments('');
    onClose();
  };

  const handleReject = () => {
    onReject?.(request?.id, comments);
    setComments('');
    onClose();
  };

  const tabs = [
    { id: 'details', label: 'Request Details', icon: 'FileText' },
    { id: 'documents', label: 'Documents', icon: 'Paperclip' }
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Icon name={getUtilityIcon(request?.utilityCategory)} size={24} className="text-primary" />
              <div>
                <h2 className="text-xl font-semibold text-foreground">{request?.requestType}</h2>
                <p className="text-sm text-muted-foreground">Request ID: {request?.requestId}</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(request?.status)}`}>
                {request?.status?.replace('-', ' ')?.toUpperCase()}
              </span>
              <div className="flex items-center space-x-1">
                <Icon name="AlertCircle" size={16} className={getPriorityColor(request?.priority)} />
                <span className={`text-sm font-medium ${getPriorityColor(request?.priority)}`}>
                  {request?.priority?.toUpperCase()}
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-muted transition-colors"
          >
            <Icon name="X" size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-border">
          {tabs?.map((tab) => (
            <button
              key={tab?.id}
              onClick={() => setActiveTab(tab?.id)}
              className={`flex items-center space-x-2 px-6 py-3 text-sm font-medium transition-colors ${
                activeTab === tab?.id
                  ? 'text-primary border-b-2 border-primary' :'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon name={tab?.icon} size={16} />
              <span>{tab?.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-6 max-h-96 overflow-y-auto">
          {activeTab === 'details' && (
            <div className="space-y-6">
              {/* Citizen Information */}
              <div>
                <h3 className="text-lg font-medium text-foreground mb-4">Citizen Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Name</label>
                    <p className="text-foreground">{request?.citizenName}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Contact</label>
                    <p className="text-foreground">{request?.citizenContact || '+91 98765 43210'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Municipality</label>
                    <p className="text-foreground">{request?.municipality}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Department</label>
                    <p className="text-foreground">{request?.department}</p>
                  </div>
                </div>
              </div>

              {/* Request Details */}
              <div>
                <h3 className="text-lg font-medium text-foreground mb-4">Request Details</h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Description</label>
                    <p className="text-foreground mt-1">{request?.description}</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Submission Date</label>
                      <p className="text-foreground">{formatDate(request?.submissionDate)}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Expected Completion</label>
                      <p className="text-foreground">{formatDate(request?.expectedCompletion || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000))}</p>
                    </div>
                  </div>
                  
                  {/* Required Documents Section */}
                  {request?.originalData?.details?.requiredDocuments && (
                    <div className="mt-4">
                      <label className="text-sm font-medium text-muted-foreground">Required Documents</label>
                      <div className="mt-2 space-y-2">
                        {request.originalData.details.requiredDocuments.map((docType, index) => (
                          <div key={index} className="flex items-center gap-2">
                            <Icon name="FileText" size={16} className="text-muted-foreground" />
                            <span className="text-sm text-foreground">{docType}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'documents' && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-foreground">Uploaded Documents</h3>
              
              {/* Debug info */}
              <div className="text-xs text-muted-foreground mb-2">
                Debug: Found {realDocuments?.length} documents
                {realDocuments?.length > 0 && (
                  <div className="mt-1">
                    {realDocuments.map((doc, i) => (
                      <div key={i}>File {i+1}: {doc.name} - URL: {doc.url}</div>
                    ))}
                  </div>
                )}
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {realDocuments?.length > 0 ? realDocuments.map((doc) => (
                  <div
                    key={doc?.id}
                    className="border border-border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                    onClick={() => setSelectedDocument(doc)}
                  >
                    <div className="flex items-center space-x-3 mb-3">
                      <Icon name={doc?.type === 'pdf' ? 'FileText' : 'Image'} size={20} className="text-primary" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{doc?.name}</p>
                        <p className="text-xs text-muted-foreground">{doc?.size}</p>
                      </div>
                    </div>
                    {doc?.type === 'image' && (
                      <div className="aspect-video bg-muted rounded overflow-hidden">
                        <img
                          src={doc?.url}
                          alt={doc?.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            console.error('Failed to load image:', doc?.url);
                            e.target.src = '/assets/images/no_image.png';
                          }}
                          onLoad={() => {
                            console.log('Successfully loaded image:', doc?.url);
                          }}
                        />
                      </div>
                    )}
                    {doc?.type === 'pdf' && (
                      <div className="aspect-video bg-muted rounded overflow-hidden border">
                        <div className="h-full flex flex-col items-center justify-center p-4">
                          <Icon name="FileText" size={32} className="text-muted-foreground mb-2" />
                          <p className="text-xs text-muted-foreground text-center mb-2">
                            {doc?.name}
                          </p>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                window.open(doc?.url, '_blank');
                              }}
                              className="text-xs"
                            >
                              <Icon name="ExternalLink" size={14} className="mr-1" />
                              View PDF
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                const link = document.createElement('a');
                                link.href = doc?.url;
                                link.download = doc?.name;
                                document.body.appendChild(link);
                                link.click();
                                document.body.removeChild(link);
                              }}
                              className="text-xs"
                            >
                              <Icon name="Download" size={14} className="mr-1" />
                              Download
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}
                    <p className="text-xs text-muted-foreground mt-2">
                      Uploaded: {formatDate(doc?.uploadDate)}
                    </p>
                  </div>
                )) : (
                  <div className="col-span-full text-center py-8">
                    <Icon name="FileText" size={48} className="mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium text-foreground mb-2">No Documents Uploaded</h3>
                    <p className="text-muted-foreground">
                      This request doesn't have any uploaded documents yet.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}


        </div>

        {/* Footer with Actions */}
        {request?.status === 'pending' && (
          <div className="border-t border-border p-6">
            <div className="space-y-4">
              <Input
                label="Comments (Optional)"
                type="text"
                placeholder="Add comments for your decision..."
                value={comments}
                onChange={(e) => setComments(e?.target?.value)}
              />
              <div className="flex items-center justify-end space-x-3">
                <Button
                  variant="outline"
                  onClick={onClose}
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={handleReject}
                  iconName="X"
                  iconPosition="left"
                >
                  Reject
                </Button>
                <Button
                  variant="success"
                  onClick={handleApprove}
                  iconName="Check"
                  iconPosition="left"
                >
                  Approve
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
      {/* Document Viewer Modal */}
      {selectedDocument && (
        <div className="fixed inset-0 bg-black bg-opacity-75 z-60 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h3 className="text-lg font-medium text-foreground">{selectedDocument?.name}</h3>
              <button
                onClick={() => setSelectedDocument(null)}
                className="p-2 rounded-lg hover:bg-muted transition-colors"
              >
                <Icon name="X" size={20} />
              </button>
            </div>
            <div className="p-4 flex items-center justify-center min-h-96">
              {selectedDocument?.type === 'image' ? (
                <img
                  src={selectedDocument?.url}
                  alt={selectedDocument?.name}
                  className="max-w-full max-h-full object-contain"
                  onError={(e) => {
                    e.target.src = '/assets/images/no_image.png';
                  }}
                />
              ) : selectedDocument?.type === 'pdf' ? (
                <iframe
                  src={selectedDocument?.url}
                  className="w-full h-96 border rounded"
                  title={selectedDocument?.name}
                />
              ) : (
                <div className="text-center">
                  <Icon name="FileText" size={64} className="text-muted-foreground mb-4" />
                  <p className="text-foreground mb-2">{selectedDocument?.name}</p>
                  <Button
                    variant="outline"
                    onClick={() => window.open(selectedDocument?.url, '_blank')}
                    iconName="ExternalLink"
                    iconPosition="left"
                  >
                    Open Document
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RequestDetailModal;