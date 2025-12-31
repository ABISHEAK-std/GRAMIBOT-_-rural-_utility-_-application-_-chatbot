import React from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const RequestCard = ({ request, onRequestClick, onQuickAction }) => {
  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown date';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getStatusColor = (status) => {
    const statusLower = status?.toLowerCase() || 'pending';
    switch (statusLower) {
      case 'approved':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'in-progress':
      case 'in progress':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'on-hold':
      case 'on hold':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      default:
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    }
  };

  const getPriorityConfig = (priority) => {
    // Priority detection removed
    return null;
  };

  const currentPriority = null;
  const priorityConfig = null;
  
  // Get the current status and normalize it
  const currentStatus = (request.status || 'pending').toLowerCase();
  const isPending = currentStatus === 'pending' || currentStatus === 'pending review';
  const isApproved = currentStatus === 'approved';
  const isRejected = currentStatus === 'rejected';

  // Add safe click handler
  const handleCardClick = () => {
    if (onRequestClick && typeof onRequestClick === 'function') {
      onRequestClick(request);
    } else {
      console.warn('onRequestClick is not a function or not provided');
    }
  };

  const handleQuickActionClick = (action) => {
    if (onQuickAction && typeof onQuickAction === 'function') {
      onQuickAction(request.id || request._id, action);
    } else {
      console.warn('onQuickAction is not a function or not provided');
    }
  };

  return (
    <div className={`bg-card border rounded-lg p-6 hover:shadow-md transition-all cursor-pointer border-border`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1" onClick={handleCardClick}>
          <div className="flex items-center space-x-3 mb-2">
            <h3 className="font-semibold text-foreground text-lg line-clamp-1">
              {request.citizenName || request.details?.contactName || 'Anonymous User'}
            </h3>
          </div>
          
          {/* Request Details */}
          <div className="flex items-center space-x-4 text-sm text-muted-foreground mb-3">
            <span className="flex items-center space-x-1">
              <Icon name="Calendar" size={14} />
              <span>{formatDate(request.submissionDate || request.createdAt)}</span>
            </span>
            <span className="flex items-center space-x-1">
              <Icon name="Tag" size={14} />
              <span>{request.department || request.category || 'General'}</span>
            </span>
          </div>
        </div>

        {/* Status Badge */}
        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(request.status)}`}>
          {request.status || 'Pending'}
        </span>
      </div>

      {/* Description */}
      <div onClick={handleCardClick}>
        <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
          {request.description || request.details?.description || 'No description available'}
        </p>
      </div>

      {/* Contact Info */}
      <div className="flex items-center justify-between mb-4" onClick={handleCardClick}>
        <div className="flex items-center space-x-4 text-sm text-muted-foreground">
          <span className="flex items-center space-x-1">
            <Icon name="Phone" size={14} />
            <span>{request.citizenContact || request.details?.contactPhone || 'N/A'}</span>
          </span>
          <span className="flex items-center space-x-1">
            <Icon name="Hash" size={14} />
            <span className="font-mono text-xs">
              {(request.id || request._id || '').substring(0, 8)}...
            </span>
          </span>
        </div>
      </div>

      {/* Action Buttons - Only show for pending requests */}
      {isPending ? (
        <div className="flex items-center space-x-2 pt-4 border-t border-border">
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              handleQuickActionClick('approve');
            }}
            className="flex-1 text-green-600 border-green-200 hover:bg-green-50"
          >
            <Icon name="Check" size={14} className="mr-1" />
            Approve
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              handleQuickActionClick('reject');
            }}
            className="flex-1 text-red-600 border-red-200 hover:bg-red-50"
          >
            <Icon name="X" size={14} className="mr-1" />
            Reject
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCardClick}
            className="px-3"
          >
            <Icon name="Eye" size={14} />
          </Button>
        </div>
      ) : (
        /* Status indicator for non-pending requests */
        <div className="flex items-center justify-between pt-4 border-t border-border">
          <div className="flex items-center space-x-2">
            {isApproved && (
              <div className="flex items-center space-x-2 text-green-600">
                <Icon name="CheckCircle" size={16} />
                <span className="text-sm font-medium">Request Approved</span>
              </div>
            )}
            {isRejected && (
              <div className="flex items-center space-x-2 text-red-600">
                <Icon name="XCircle" size={16} />
                <span className="text-sm font-medium">Request Rejected</span>
              </div>
            )}
            {!isApproved && !isRejected && (
              <div className="flex items-center space-x-2 text-blue-600">
                <Icon name="Clock" size={16} />
                <span className="text-sm font-medium">In Progress</span>
              </div>
            )}
          </div>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCardClick}
            className="px-3"
          >
            <Icon name="Eye" size={14} />
          </Button>
        </div>
      )}
    </div>
  );
};

export default RequestCard;