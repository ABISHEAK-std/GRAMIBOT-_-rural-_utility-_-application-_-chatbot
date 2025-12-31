import React from 'react';
import Icon from '../../../components/AppIcon';


const LoadingIndicator = ({ message = "Processing your request..." }) => {
  return (
    <div className="flex justify-center items-center py-8">
      <div className="flex flex-col items-center space-y-4">
        {/* Animated Processing Icon */}
        <div className="relative">
          <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <Icon name="Bot" size={20} className="text-primary" />
          </div>
        </div>

        {/* Loading Message */}
        <div className="text-center space-y-2">
          <p className="text-sm font-medium text-foreground">
            {message}
          </p>
          <div className="flex items-center justify-center space-x-1">
            <div className="w-1 h-1 bg-primary rounded-full animate-bounce"></div>
            <div className="w-1 h-1 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
            <div className="w-1 h-1 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
          </div>
        </div>

        {/* Status Updates */}
        <div className="bg-muted/50 rounded-lg px-4 py-2 max-w-sm">
          <div className="flex items-center space-x-2">
            <Icon name="Cpu" size={14} className="text-muted-foreground animate-pulse" />
            <span className="text-xs text-muted-foreground">
              AI is analyzing your request...
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoadingIndicator;