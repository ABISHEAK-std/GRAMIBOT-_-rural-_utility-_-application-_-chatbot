import React from 'react';
import Icon from '../../../components/AppIcon';

const ContactSection = () => {
  const contactMethods = [
    {
      id: 'phone',
      title: 'Phone Support',
      description: 'Call our helpline for immediate assistance',
      value: '+91 1800-123-4567',
      icon: 'Phone',
      color: 'text-primary'
    },
    {
      id: 'email',
      title: 'Email Support',
      description: 'Send us your queries via email',
      value: 'support@gramibot.gov.in',
      icon: 'Mail',
      color: 'text-secondary'
    },
    {
      id: 'office',
      title: 'Office Address',
      description: 'Visit our government office',
      value: 'Municipal Corporation Building\nNew Delhi - 110001',
      icon: 'MapPin',
      color: 'text-accent'
    }
  ];

  const workingHours = [
    { day: 'Monday - Friday', time: '9:00 AM - 6:00 PM' },
    { day: 'Saturday', time: '9:00 AM - 2:00 PM' },
    { day: 'Sunday', time: 'Closed' }
  ];

  return (
    <section className="py-16 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-foreground mb-4">
            Need Help? Contact Us
          </h2>
          <p className="text-lg text-muted-foreground">
            Our support team is here to assist you with any questions or concerns
          </p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact Methods */}
          <div>
            <h3 className="text-xl font-semibold text-foreground mb-6">
              Get in Touch
            </h3>
            <div className="space-y-6">
              {contactMethods?.map((method) => (
                <div key={method?.id} className="flex items-start space-x-4">
                  <div className="flex items-center justify-center w-12 h-12 bg-card rounded-lg border border-border">
                    <Icon name={method?.icon} size={20} className={method?.color} />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-foreground mb-1">
                      {method?.title}
                    </h4>
                    <p className="text-sm text-muted-foreground mb-2">
                      {method?.description}
                    </p>
                    <p className="text-sm font-medium text-foreground whitespace-pre-line">
                      {method?.value}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          {/* Working Hours & Emergency */}
          <div>
            <h3 className="text-xl font-semibold text-foreground mb-6">
              Office Hours
            </h3>
            <div className="bg-card rounded-lg p-6 border border-border mb-6">
              <div className="space-y-3">
                {workingHours?.map((schedule, index) => (
                  <div key={index} className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">
                      {schedule?.day}
                    </span>
                    <span className="text-sm font-medium text-foreground">
                      {schedule?.time}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Emergency Contact */}
            <div className="bg-error/10 border border-error/20 rounded-lg p-6">
              <div className="flex items-center space-x-3 mb-3">
                <Icon name="AlertTriangle" size={20} className="text-error" />
                <h4 className="font-semibold text-error">Emergency Services</h4>
              </div>
              <p className="text-sm text-muted-foreground mb-2">
                For urgent government service issues:
              </p>
              <p className="text-sm font-medium text-foreground">
                Emergency Helpline: +91 1800-911-911
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;