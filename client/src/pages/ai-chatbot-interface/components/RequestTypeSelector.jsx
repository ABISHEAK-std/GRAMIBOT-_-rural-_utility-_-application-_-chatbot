import React from 'react';

import Icon from '../../../components/AppIcon';
import { cn } from '../../../utils/cn';

const RequestTypeSelector = ({ onSelect, className }) => {
  const requestTypes = [
    {
      id: 'request',
      title: 'Service Request',
      description: 'Request new services or assistance',
      icon: 'Plus',
      color: 'bg-blue-500'
    },
    {
      id: 'complaint',
      title: 'File Complaint',
      description: 'Report issues with existing services',
      icon: 'AlertCircle',
      color: 'bg-red-500'
    }
  ];

  return (
    <div className={cn("space-y-4", className)}>
      <div className="text-center space-y-2">
        <h3 className="text-lg font-semibold text-foreground">
          How can I help you today?
        </h3>
        <p className="text-sm text-muted-foreground">
          Choose the type of assistance you need
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {requestTypes?.map((type) => (
          <button
            key={type?.id}
            onClick={() => onSelect(type?.title)}
            className="group flex flex-col items-center p-6 bg-card border-2 border-border hover:border-primary rounded-xl transition-all duration-200 hover:shadow-md hover:scale-105 active:scale-95"
          >
            <div className={cn(
              "w-12 h-12 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-200",
              type?.color
            )}>
              <Icon name={type?.icon} size={24} color="white" />
            </div>
            <h4 className="text-base font-semibold text-foreground group-hover:text-primary transition-colors">
              {type?.title}
            </h4>
            <p className="text-sm text-muted-foreground text-center mt-1">
              {type?.description}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
};

export default RequestTypeSelector;