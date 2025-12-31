import React from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const RequestHeader = ({ request, onClose }) => {
  const getUtilityCategoryIcon = (category) => {
    const iconMap = {
      'water': 'Droplets',
      'electricity': 'Zap',
      'gas': 'Flame',
      'sanitation': 'Trash2',
      'documents': 'FileText',
      'other': 'Settings'
    };
    return iconMap?.[category?.toLowerCase()] || 'Settings';
  };

  const getUtilityCategoryColor = (category) => {
    const colorMap = {
      'water': 'text-blue-600',
      'electricity': 'text-yellow-600',
      'gas': 'text-orange-600',
      'sanitation': 'text-green-600',
      'documents': 'text-purple-600',
      'other': 'text-gray-600'
    };
    return colorMap?.[category?.toLowerCase()] || 'text-gray-600';
  };

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp)?.toLocaleString('en-IN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  return (
    <div className="flex items-center justify-between p-6 border-b border-border bg-card">
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-3">
          <div className={`p-2 rounded-lg bg-muted ${getUtilityCategoryColor(request?.category)}`}>
            <Icon name={getUtilityCategoryIcon(request?.category)} size={24} />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-foreground">
              Request #{request?.id}
            </h2>
            <p className="text-sm text-muted-foreground">
              {request?.category} • Submitted {formatTimestamp(request?.submittedAt)}
            </p>
          </div>
        </div>
      </div>
      <div className="flex items-center space-x-4">
        <div className="text-right">
          <p className="text-sm font-medium text-foreground">{request?.citizenName}</p>
          <p className="text-xs text-muted-foreground">{request?.citizenPhone}</p>
        </div>
        <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
          <Icon name="User" size={20} color="white" />
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onClose}
          iconName="X"
          className="ml-4"
        />
      </div>
    </div>
  );
};

export default RequestHeader;