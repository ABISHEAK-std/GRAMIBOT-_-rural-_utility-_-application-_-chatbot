import React from 'react';
import Icon from '../../../components/AppIcon';

const HowItWorks = () => {
  const steps = [
    {
      id: 1,
      title: 'Start Conversation',
      description: 'Chat with our AI assistant in simple language about your government service needs',
      icon: 'MessageCircle',
      color: 'text-primary'
    },
    {
      id: 2,
      title: 'Upload Documents',
      description: 'Submit required documents securely through our platform with automatic validation',
      icon: 'Upload',
      color: 'text-secondary'
    },
    {
      id: 3,
      title: 'Track Progress',
      description: 'Monitor your request status in real-time and receive updates on approval progress',
      icon: 'Clock',
      color: 'text-accent'
    },
    {
      id: 4,
      title: 'Get Approved',
      description: 'Receive notifications when your request is approved and access your documents',
      icon: 'CheckCircle',
      color: 'text-success'
    }
  ];

  return (
    <section className="py-16 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-foreground mb-4">
            How GRAMIBOT Works
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Simple 4-step process to get your government services completed efficiently
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps?.map((step, index) => (
            <div key={step?.id} className="relative">
              {/* Connector Line */}
              {index < steps?.length - 1 && (
                <div className="hidden lg:block absolute top-8 left-full w-full h-0.5 bg-border z-0">
                  <div className="absolute right-0 top-1/2 transform -translate-y-1/2 w-2 h-2 bg-border rounded-full"></div>
                </div>
              )}
              
              <div className="relative z-10 text-center">
                <div className="flex items-center justify-center w-16 h-16 bg-card border-2 border-border rounded-full mx-auto mb-4 shadow-sm">
                  <Icon name={step?.icon} size={28} className={step?.color} />
                </div>
                
                <div className="bg-card rounded-lg p-6 shadow-sm border border-border">
                  <div className="text-sm font-medium text-primary mb-2">
                    Step {step?.id}
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-3">
                    {step?.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {step?.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;