import React from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const HeroSection = ({ onCitizenLogin, onOfficialLogin }) => {
  return (
    <section className="relative bg-gradient-to-br from-primary/5 via-background to-secondary/5 py-16 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Content */}
          <div className="text-center lg:text-left">
            <div className="flex items-center justify-center lg:justify-start space-x-2 mb-6">
              <div className="flex items-center justify-center w-12 h-12 bg-primary rounded-lg">
                <Icon name="Bot" size={28} color="white" />
              </div>
              <div className="flex flex-col">
                <span className="text-2xl font-bold text-foreground">GRAMIBOT</span>
                <span className="text-sm text-muted-foreground">Government Services AI</span>
              </div>
            </div>
            
            <h1 className="text-4xl lg:text-5xl font-bold text-foreground mb-6">
              Simplify Government Services with
              <span className="text-primary block mt-2">AI-Powered Assistance</span>
            </h1>
            
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl">
              Submit requests and complaints through natural language conversations. 
              Get instant help for water, electricity, gas, sanitation, documents, and other government services.
            </p>
            
            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Button
                variant="default"
                size="lg"
                onClick={onCitizenLogin}
                iconName="User"
                iconPosition="left"
                className="text-lg px-8 py-4"
              >
                Citizen Login
              </Button> 
              
              <Button
                variant="outline"
                size="lg"
                onClick={onOfficialLogin}
                iconName="Shield"
                iconPosition="left"
                className="text-lg px-8 py-4"
              >
                Official Login
              </Button>
            </div>
            
            {/* Trust Indicators */}
            <div className="flex items-center justify-center lg:justify-start space-x-6 mt-8">
              <div className="flex items-center space-x-2">
                {/* <Icon name="Shield" size={20} className="text-success" /> */}
                {/* <span className="text-sm text-muted-foreground">SSL Secured</span> */}
              </div>
              <div className="flex items-center space-x-2">
                {/* <Icon name="Award" size={20} className="text-success" />
                <span className="text-sm text-muted-foreground">Government Certified</span> */}
              </div>
              <div className="flex items-center space-x-2">
                {/* <Icon name="Clock" size={20} className="text-success" />
                <span className="text-sm text-muted-foreground">24/7 Available</span> */}
              </div>
            </div>
          </div>
          
          {/* Hero Image */}
          <div className="relative">
            <div className="bg-card rounded-2xl shadow-xl p-8 border border-border">
              <div className="grid grid-cols-2 gap-6">
                <div className="bg-primary/10 rounded-lg p-4 text-center">
                  <Icon name="MessageCircle" size={32} className="text-primary mx-auto mb-2" />
                  <p className="text-sm font-medium text-foreground">AI Chat</p>
                </div>
                <div className="bg-secondary/10 rounded-lg p-4 text-center">
                  <Icon name="FileText" size={32} className="text-secondary mx-auto mb-2" />
                  <p className="text-sm font-medium text-foreground">Documents</p>
                </div>
                <div className="bg-accent/10 rounded-lg p-4 text-center">
                  <Icon name="Clock" size={32} className="text-accent mx-auto mb-2" />
                  <p className="text-sm font-medium text-foreground">Track Status</p>
                </div>
                <div className="bg-success/10 rounded-lg p-4 text-center">
                  <Icon name="CheckCircle" size={32} className="text-success mx-auto mb-2" />
                  <p className="text-sm font-medium text-foreground">Get Approved</p>
                </div>
              </div>
            </div>
            
            {/* Floating Elements */}
            <div className="absolute -top-4 -right-4 w-16 h-16 bg-primary/20 rounded-full animate-gentle-pulse"></div>
            <div className="absolute -bottom-4 -left-4 w-12 h-12 bg-secondary/20 rounded-full animate-gentle-pulse" style={{ animationDelay: '1s' }}></div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;