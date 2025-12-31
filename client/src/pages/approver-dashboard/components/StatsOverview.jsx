import React from 'react';
import Icon from '../../../components/AppIcon';

const StatsOverview = ({ stats = {}, requests = [] }) => {
  // Calculate real statistics from requests data
  const calculateRealStats = () => {
    if (!requests || requests.length === 0) {
      return {
        totalRequests: 0,
        pendingReview: 0,
        inProgress: 0,
        approvedToday: 0,
        rejectedToday: 0,
        averageProcessingTime: '0 days'
      };
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const totalRequests = requests.length;
    const pendingReview = requests.filter(req => req.status === 'pending').length;
    const inProgress = requests.filter(req => req.status === 'in-progress').length;
    
    // Count approved and rejected today
    const approvedToday = requests.filter(req => {
      if (req.status !== 'approved') return false;
      const approvedDate = new Date(req.updatedAt || req.createdAt);
      return approvedDate >= today;
    }).length;

    const rejectedToday = requests.filter(req => {
      if (req.status !== 'rejected') return false;
      const rejectedDate = new Date(req.updatedAt || req.createdAt);
      return rejectedDate >= today;
    }).length;

    // Calculate average processing time
    const completedRequests = requests.filter(req => 
      req.status === 'approved' || req.status === 'rejected'
    );

    let totalProcessingTime = 0;
    let validRequests = 0;

    completedRequests.forEach(req => {
      const created = new Date(req.createdAt);
      const updated = new Date(req.updatedAt || req.createdAt);
      const processingTime = updated - created;
      
      if (processingTime > 0) {
        totalProcessingTime += processingTime;
        validRequests++;
      }
    });

    const averageProcessingTime = validRequests > 0 
      ? `${(totalProcessingTime / validRequests / (1000 * 60 * 60 * 24)).toFixed(1)} days`
      : '0 days';

    return {
      totalRequests,
      pendingReview,
      inProgress,
      approvedToday,
      rejectedToday,
      averageProcessingTime
    };
  };

  const realStats = calculateRealStats();
  const defaultStats = {
    ...realStats,
    ...stats // Allow override from props if needed
  };

  const statCards = [
    {
      title: 'Total Requests',
      value: defaultStats?.totalRequests,
      icon: 'FileText',
      color: 'text-primary',
      bgColor: 'bg-primary/10',
      change: '+12%',
      changeType: 'positive'
    },
    {
      title: 'Pending Review',
      value: defaultStats?.pendingReview,
      icon: 'Clock',
      color: 'text-warning',
      bgColor: 'bg-warning/10',
      change: '+5',
      changeType: 'neutral'
    },
    {
      title: 'In Progress',
      value: defaultStats?.inProgress,
      icon: 'RefreshCw',
      color: 'text-primary',
      bgColor: 'bg-primary/10',
      change: '-3',
      changeType: 'negative'
    },
    {
      title: 'Approved Today',
      value: defaultStats?.approvedToday,
      icon: 'CheckCircle',
      color: 'text-success',
      bgColor: 'bg-success/10',
      change: '+8',
      changeType: 'positive'
    },
    {
      title: 'Rejected Today',
      value: defaultStats?.rejectedToday,
      icon: 'XCircle',
      color: 'text-error',
      bgColor: 'bg-error/10',
      change: '+1',
      changeType: 'neutral'
    },
    {
      title: 'Avg. Processing Time',
      value: defaultStats?.averageProcessingTime,
      icon: 'Timer',
      color: 'text-muted-foreground',
      bgColor: 'bg-muted',
      change: '-0.3 days',
      changeType: 'positive'
    }
  ];

  const getChangeColor = (changeType) => {
    switch (changeType) {
      case 'positive':
        return 'text-success';
      case 'negative':
        return 'text-error';
      default:
        return 'text-muted-foreground';
    }
  };

  const getChangeIcon = (changeType) => {
    switch (changeType) {
      case 'positive':
        return 'TrendingUp';
      case 'negative':
        return 'TrendingDown';
      default:
        return 'Minus';
    }
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
      {statCards?.map((stat, index) => (
        <div
          key={index}
          className="bg-card border border-border rounded-lg p-4 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center justify-between mb-3">
            <div className={`p-2 rounded-lg ${stat?.bgColor}`}>
              <Icon name={stat?.icon} size={20} className={stat?.color} />
            </div>
            <div className={`flex items-center space-x-1 text-xs ${getChangeColor(stat?.changeType)}`}>
              <Icon name={getChangeIcon(stat?.changeType)} size={12} />
              <span>{stat?.change}</span>
            </div>
          </div>
          
          <div>
            <p className="text-2xl font-bold text-foreground mb-1">
              {typeof stat?.value === 'number' ? stat?.value?.toLocaleString('en-IN') : stat?.value}
            </p>
            <p className="text-sm text-muted-foreground">{stat?.title}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatsOverview;