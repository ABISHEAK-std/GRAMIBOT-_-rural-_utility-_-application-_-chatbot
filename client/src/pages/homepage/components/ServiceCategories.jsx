import React from 'react';
import Icon from '../../../components/AppIcon';

const ServiceCategories = () => {
  const categories = [
    {
      id: 'water',
      name: 'Water Services',
      description: 'Water connection, billing issues, quality complaints',
      icon: 'Droplets',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200'
    },
    {
      id: 'electricity',
      name: 'Electricity',
      description: 'Power connection, outages, meter readings',
      icon: 'Zap',
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
      borderColor: 'border-yellow-200'
    },
    {
      id: 'gas',
      name: 'Gas Services',
      description: 'Gas connection, pipeline issues, safety concerns',
      icon: 'Flame',
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      borderColor: 'border-orange-200'
    },
    {
      id: 'sanitation',
      name: 'Sanitation',
      description: 'Waste collection, drainage, cleanliness issues',
      icon: 'Trash2',
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200'
    },
    {
      id: 'documents',
      name: 'Government Documents',
      description: 'Certificates, licenses, permits, renewals',
      icon: 'FileText',
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-200'
    },
    {
      id: 'other',
      name: 'Other Facilities',
      description: 'Roads, parks, street lights, public facilities',
      icon: 'Building2',
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50',
      borderColor: 'border-indigo-200'
    }
  ];

  return (
    <section className="py-16 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-foreground mb-4">
            Government Services We Cover
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Get assistance with all major government services through our AI-powered platform
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories?.map((category) => (
            <div
              key={category?.id}
              className={`${category?.bgColor} ${category?.borderColor} border rounded-xl p-6 hover:shadow-lg transition-all duration-300 hover:scale-105`}
            >
              <div className="flex items-start space-x-4">
                <div className={`${category?.bgColor} p-3 rounded-lg border ${category?.borderColor}`}>
                  <Icon name={category?.icon} size={24} className={category?.color} />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    {category?.name}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {category?.description}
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

export default ServiceCategories;