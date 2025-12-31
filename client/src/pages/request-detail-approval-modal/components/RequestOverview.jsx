import React from 'react';
import Icon from '../../../components/AppIcon';

const RequestOverview = ({ request }) => {
  const getPriorityColor = (priority) => {
    const colorMap = {
      'urgent': 'text-red-600 bg-red-50',
      'high': 'text-orange-600 bg-orange-50',
      'medium': 'text-yellow-600 bg-yellow-50',
      'low': 'text-green-600 bg-green-50'
    };
    return colorMap?.[priority?.toLowerCase()] || 'text-gray-600 bg-gray-50';
  };

  const getStatusColor = (status) => {
    const colorMap = {
      'pending': 'text-yellow-600 bg-yellow-50',
      'in-progress': 'text-blue-600 bg-blue-50',
      'approved': 'text-green-600 bg-green-50',
      'rejected': 'text-red-600 bg-red-50',
      'on-hold': 'text-gray-600 bg-gray-50'
    };
    return colorMap?.[status?.toLowerCase()] || 'text-gray-600 bg-gray-50';
  };

  const formatAddress = (address) => {
    if (!address) return 'Not specified';
    return `${address?.street}, ${address?.area}, ${address?.city} - ${address?.pincode}`;
  };

  return (
    <div className="p-6 space-y-6">
      {/* Status and Priority */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground">Current Status</label>
          <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(request?.status)}`}>
            <Icon name="Circle" size={8} className="mr-2" />
            {request?.status?.charAt(0)?.toUpperCase() + request?.status?.slice(1)}
          </div>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground">Priority Level</label>
          <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getPriorityColor(request?.priority)}`}>
            <Icon name="AlertTriangle" size={14} className="mr-2" />
            {request?.priority?.charAt(0)?.toUpperCase() + request?.priority?.slice(1)}
          </div>
        </div>
      </div>
      {/* Request Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-muted-foreground">Request Type</label>
            <p className="mt-1 text-foreground font-medium">{request?.requestType}</p>
          </div>
          
          <div>
            <label className="text-sm font-medium text-muted-foreground">Category</label>
            <p className="mt-1 text-foreground">{request?.category}</p>
          </div>

          <div>
            <label className="text-sm font-medium text-muted-foreground">Department</label>
            <p className="mt-1 text-foreground">{request?.department}</p>
          </div>

          <div>
            <label className="text-sm font-medium text-muted-foreground">Assigned To</label>
            <p className="mt-1 text-foreground">{request?.assignedTo || 'Unassigned'}</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-muted-foreground">Location</label>
            <p className="mt-1 text-foreground">{formatAddress(request?.location)}</p>
          </div>

          <div>
            <label className="text-sm font-medium text-muted-foreground">Contact Information</label>
            <div className="mt-1 space-y-1">
              <p className="text-foreground">{request?.citizenName}</p>
              <p className="text-muted-foreground">{request?.citizenPhone}</p>
              <p className="text-muted-foreground">{request?.citizenEmail}</p>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-muted-foreground">Expected Resolution</label>
            <p className="mt-1 text-foreground">{request?.expectedResolution || 'Not specified'}</p>
          </div>
        </div>
      </div>
      {/* Description */}
      <div>
        <label className="text-sm font-medium text-muted-foreground">Request Description</label>
        <div className="mt-2 p-4 bg-muted rounded-lg">
          <p className="text-foreground whitespace-pre-wrap">{request?.description}</p>
        </div>
      </div>
      {/* Special Requirements */}
      {request?.specialRequirements && (
        <div>
          <label className="text-sm font-medium text-muted-foreground">Special Requirements</label>
          <div className="mt-2 p-4 bg-amber-50 border border-amber-200 rounded-lg">
            <div className="flex items-start space-x-2">
              <Icon name="AlertCircle" size={16} className="text-amber-600 mt-0.5" />
              <p className="text-amber-800">{request?.specialRequirements}</p>
            </div>
          </div>
        </div>
      )}
      {/* Timeline */}
      <div>
        <label className="text-sm font-medium text-muted-foreground">Timeline</label>
        <div className="mt-3 space-y-3">
          {request?.timeline?.map((event, index) => (
            <div key={index} className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-2 h-2 bg-primary rounded-full mt-2"></div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">{event?.action}</p>
                <p className="text-xs text-muted-foreground">
                  {new Date(event.timestamp)?.toLocaleString('en-IN')}
                </p>
                {event?.note && (
                  <p className="text-sm text-muted-foreground mt-1">{event?.note}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RequestOverview;