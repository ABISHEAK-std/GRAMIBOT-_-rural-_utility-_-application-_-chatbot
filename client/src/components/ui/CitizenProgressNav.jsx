import React from 'react';
import Icon from '../AppIcon';

const CitizenProgressNav = ({ currentStep = 1, onStepClick, className = '' }) => {
  const steps = [
    {
      id: 1,
      title: 'Chat Assistant',
      description: 'Get help and guidance',
      icon: 'MessageCircle',
      path: '/ai-chatbot-interface'
    },
    {
      id: 2,
      title: 'Upload Documents',
      description: 'Submit required files',
      icon: 'Upload',
      path: '/document-upload-review'
    },
    {
      id: 3,
      title: 'Track Progress',
      description: 'Monitor your request',
      icon: 'Clock',
      path: '/citizen-request-tracking'
    }
  ];

  const handleStepClick = (step) => {
    if (onStepClick && step?.id <= currentStep) {
      onStepClick(step);
    }
  };

  const getStepStatus = (stepId) => {
    if (stepId < currentStep) return 'completed';
    if (stepId === currentStep) return 'current';
    return 'upcoming';
  };

  const getStepClasses = (stepId) => {
    const status = getStepStatus(stepId);
    const baseClasses = 'flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all duration-200';
    
    switch (status) {
      case 'completed':
        return `${baseClasses} bg-success border-success text-success-foreground cursor-pointer hover:scale-105`;
      case 'current':
        return `${baseClasses} bg-primary border-primary text-primary-foreground`;
      case 'upcoming':
        return `${baseClasses} bg-muted border-border text-muted-foreground`;
      default:
        return baseClasses;
    }
  };

  const getConnectorClasses = (stepId) => {
    const isCompleted = stepId < currentStep;
    return `flex-1 h-0.5 mx-4 transition-colors duration-300 ${
      isCompleted ? 'bg-success' : 'bg-border'
    }`;
  };

  return (
    <div className={`bg-card border border-border rounded-lg p-6 ${className}`}>
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-foreground">Service Guide Progress</h3>
        <p className="text-sm text-muted-foreground">Navigate through our comprehensive service guide</p>
      </div>
      {/* Desktop Progress Bar */}
      <div className="hidden md:flex items-center">
        {steps?.map((step, index) => (
          <React.Fragment key={step?.id}>
            <div className="flex flex-col items-center">
              <button
                onClick={() => handleStepClick(step)}
                className={`${getStepClasses(step?.id)} ${
                  step?.id <= currentStep ? 'cursor-pointer' : 'cursor-not-allowed'
                }`}
                disabled={step?.id > currentStep}
              >
                {getStepStatus(step?.id) === 'completed' ? (
                  <Icon name="Check" size={20} />
                ) : (
                  <Icon name={step?.icon} size={20} />
                )}
              </button>
              <div className="mt-3 text-center">
                <p className={`text-sm font-medium ${
                  getStepStatus(step?.id) === 'current' ?'text-primary' 
                    : getStepStatus(step?.id) === 'completed' ?'text-success' :'text-muted-foreground'
                }`}>
                  {step?.title}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {step?.description}
                </p>
              </div>
            </div>
            {index < steps?.length - 1 && (
              <div className={getConnectorClasses(step?.id)} />
            )}
          </React.Fragment>
        ))}
      </div>
      {/* Mobile Progress Bar */}
      <div className="md:hidden">
        <div className="flex items-center mb-4">
          {steps?.map((step, index) => (
            <React.Fragment key={step?.id}>
              <button
                onClick={() => handleStepClick(step)}
                className={`${getStepClasses(step?.id)} ${
                  step?.id <= currentStep ? 'cursor-pointer' : 'cursor-not-allowed'
                }`}
                disabled={step?.id > currentStep}
              >
                {getStepStatus(step?.id) === 'completed' ? (
                  <Icon name="Check" size={16} />
                ) : (
                  <Icon name={step?.icon} size={16} />
                )}
              </button>
              {index < steps?.length - 1 && (
                <div className={getConnectorClasses(step?.id)} />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Current Step Details */}
        <div className="bg-muted rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <div className={getStepClasses(currentStep)}>
              <Icon name={steps?.[currentStep - 1]?.icon} size={16} />
            </div>
            <div>
              <p className="font-medium text-foreground">
                Step {currentStep}: {steps?.[currentStep - 1]?.title}
              </p>
              <p className="text-sm text-muted-foreground">
                {steps?.[currentStep - 1]?.description}
              </p>
            </div>
          </div>
        </div>
      </div>
      {/* Progress Indicator */}
      <div className="mt-6">
        <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
          <span>Progress</span>
          <span>{Math.round((currentStep / steps?.length) * 100)}% Complete</span>
        </div>
        <div className="w-full bg-muted rounded-full h-2">
          <div 
            className="bg-primary h-2 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${(currentStep / steps?.length) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
};

export default CitizenProgressNav;