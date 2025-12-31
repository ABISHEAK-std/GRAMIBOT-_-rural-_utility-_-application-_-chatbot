import React from 'react';
import Icon from '../../../components/AppIcon';
import { cn } from '../../../utils/cn';

const ServiceCategorySelector = ({ onSelect, className }) => {
  const serviceCategories = [
    {
      id: 'water',
      title: 'Water',
      description: 'Water supply, quality, billing',
      icon: 'Droplets',
      color: 'bg-blue-500'
    },
    {
      id: 'electricity',
      title: 'Electricity',
      description: 'Power outages, billing, connections',
      icon: 'Zap',
      color: 'bg-yellow-500'
    },
    {
      id: 'gas',
      title: 'Gas',
      description: 'Gas supply, safety, connections',
      icon: 'Flame',
      color: 'bg-orange-500'
    },
    {
      id: 'sanitation',
      title: 'Sanitation',
      description: 'Waste collection, drainage, cleaning',
      icon: 'Trash2',
      color: 'bg-green-500'
    },
    {
      id: 'documents',
      title: 'Government Documents',
      description: 'Certificates, permits, ID cards',
      icon: 'FileText',
      color: 'bg-purple-500'
    },
    {
      id: 'other',
      title: 'Other Facilities',
      description: 'Public facilities and services',
      icon: 'Building2',
      color: 'bg-gray-500'
    }
  ];

  return (
    <div className={cn("space-y-4", className)}>
      <div className="text-center space-y-2">
        <h3 className="text-lg font-semibold text-foreground">
          Select Service Category
        </h3>
        <p className="text-sm text-muted-foreground">
          Choose the category that best matches your request
        </p>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        {serviceCategories?.map((category) => (
          <button
            key={category?.id}
            onClick={() => onSelect(category?.title)}
            className="group flex flex-col items-center p-4 bg-card border-2 border-border hover:border-primary rounded-xl transition-all duration-200 hover:shadow-md hover:scale-105 active:scale-95"
          >
            <div className={cn(
              "w-10 h-10 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-200",
              category?.color
            )}>
              <Icon name={category?.icon} size={20} color="white" />
            </div>
            <h4 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors text-center">
              {category?.title}
            </h4>
            <p className="text-xs text-muted-foreground text-center mt-1 leading-tight">
              {category?.description}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
};

export default ServiceCategorySelector;