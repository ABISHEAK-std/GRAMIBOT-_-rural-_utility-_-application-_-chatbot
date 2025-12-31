import React from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import { useNavigate } from 'react-router-dom';

const RequestContextHeader = ({ requestData, currentStep = 2, className = '' }) => {
  const navigate = useNavigate();

  const mockRequestData = {
    id: 'REQ-2024-08-001',
    category: 'Water Supply',
    subcategory: 'New Connection',
    description: 'Request for new water connection at residential property',
    priority: 'medium',
    estimatedTime: '7-10 business days',
    requiredDocuments: [
      'Property ownership proof',
      'Identity verification',
      'Address proof',
      'Property tax receipt'
    ]
  };

  const data = requestData || mockRequestData;

  const getPriorityColor = (priority) => {
    switch (priority?.toLowerCase()) {
      case 'urgent':
        return 'text-error bg-error/10';
      case 'high':
        return 'text-warning bg-warning/10';
      case 'medium':
        return 'text-primary bg-primary/10';
      case 'low':
        return 'text-success bg-success/10';
      default:
        return 'text-muted-foreground bg-muted/10';
    }
  };

  const getCategoryIcon = (category) => {
    switch (category?.toLowerCase()) {
      case 'water supply': case'water':
        return 'Droplets';
      case 'electricity':
        return 'Zap';
      case 'gas':
        return 'Flame';
      case 'sanitation':
        return 'Trash2';
      case 'government documents':
        return 'FileText';
      default:
        return 'Settings';
    }
  };

  const steps = [
    { id: 1, title: 'Chat Assistant', icon: 'MessageCircle' },
    { id: 2, title: 'Upload Documents', icon: 'Upload' },
    { id: 3, title: 'Track Progress', icon: 'Clock' }
  ];

  return (
    <div className={`bg-card border border-border rounded-xl p-6 ${className}`}>
      {/* Navigation */}
      <div className="flex items-center justify-between mb-6">
        <Button
          variant="ghost"
          onClick={() => navigate('/ai-chatbot-interface')}
          iconName="ArrowLeft"
          iconPosition="left"
        >
          Back to Chat
        </Button>
        
        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
          <span>Step {currentStep} of {steps?.length}</span>
        </div>
      </div>
      {/* Progress Steps */}
      <div className="flex items-center justify-between mb-8">
        {steps?.map((step, index) => (
          <React.Fragment key={step?.id}>
            <div className="flex flex-col items-center">
              <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                step?.id < currentStep
                  ? 'bg-success border-success text-success-foreground'
                  : step?.id === currentStep
                  ? 'bg-primary border-primary text-primary-foreground'
                  : 'bg-muted border-border text-muted-foreground'
              }`}>
                {step?.id < currentStep ? (
                  <Icon name="Check" size={16} />
                ) : (
                  <Icon name={step?.icon} size={16} />
                )}
              </div>
              <span className={`text-xs mt-2 font-medium ${
                step?.id === currentStep ? 'text-primary' : 'text-muted-foreground'
              }`}>
                {step?.title}
              </span>
            </div>
            {index < steps?.length - 1 && (
              <div className={`flex-1 h-0.5 mx-4 transition-colors duration-300 ${
                step?.id < currentStep ? 'bg-success' : 'bg-border'
              }`} />
            )}
          </React.Fragment>
        ))}
      </div>
      {/* Request Information */}
      <div className="bg-muted/30 rounded-lg p-4">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
              <Icon name={getCategoryIcon(data?.category)} size={24} className="text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">{data?.category}</h2>
              <p className="text-sm text-muted-foreground">{data?.subcategory}</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getPriorityColor(data?.priority)}`}>
              {data?.priority?.charAt(0)?.toUpperCase() + data?.priority?.slice(1)} Priority
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <p className="text-sm font-medium text-foreground mb-1">Request ID</p>
            <p className="text-sm text-muted-foreground font-mono">{data?.id}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-foreground mb-1">Estimated Processing Time</p>
            <p className="text-sm text-muted-foreground">{data?.estimatedTime}</p>
          </div>
        </div>

        <div className="mb-4">
          <p className="text-sm font-medium text-foreground mb-2">Request Description</p>
          <p className="text-sm text-muted-foreground">{data?.description}</p>
        </div>

        {/* Required Documents */}
        <div>
          <p className="text-sm font-medium text-foreground mb-3">Required Documents</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {data?.requiredDocuments?.map((doc, index) => (
              <div key={index} className="flex items-center space-x-2 text-sm">
                <Icon name="FileText" size={14} className="text-primary" />
                <span className="text-muted-foreground">{doc}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* Current Step Info */}
      <div className="mt-6 bg-primary/5 border border-primary/20 rounded-lg p-4">
        <div className="flex items-center space-x-3">
          <Icon name="Upload" size={20} className="text-primary" />
          <div>
            <h3 className="font-medium text-foreground">Upload Supporting Documents</h3>
            <p className="text-sm text-muted-foreground">
              Please upload all required documents to proceed with your request. Ensure documents are clear and readable.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RequestContextHeader;