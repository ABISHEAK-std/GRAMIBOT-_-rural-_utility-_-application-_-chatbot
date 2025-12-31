import React from 'react';
import Icon from '../../../components/AppIcon';

const StatsSection = () => {
  const stats = [
    {
      id: 'requests',
      value: '50,000+',
      label: 'Requests Processed',
      icon: 'FileCheck',
      color: 'text-primary'
    },
    {
      id: 'citizens',
      value: '25,000+',
      label: 'Citizens Served',
      icon: 'Users',
      color: 'text-secondary'
    },
    {
      id: 'departments',
      value: '15+',
      label: 'Government Departments',
      icon: 'Building',
      color: 'text-accent'
    },
    {
      id: 'satisfaction',
      value: '95%',
      label: 'Satisfaction Rate',
      icon: 'Star',
      color: 'text-success'
    }
  ];

  return (
    <section className="py-16 bg-card">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-foreground mb-4">
            Trusted by Citizens Across India
          </h2>
          <p className="text-lg text-muted-foreground">
            Our platform has successfully streamlined government services for thousands of citizens
          </p>
        </div>
        
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {stats?.map((stat) => (
            <div key={stat?.id} className="text-center">
              <div className="flex items-center justify-center w-16 h-16 bg-muted rounded-full mx-auto mb-4">
                <Icon name={stat?.icon} size={28} className={stat?.color} />
              </div>
              <div className="text-3xl font-bold text-foreground mb-2">
                {stat?.value}
              </div>
              <div className="text-sm text-muted-foreground">
                {stat?.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StatsSection;