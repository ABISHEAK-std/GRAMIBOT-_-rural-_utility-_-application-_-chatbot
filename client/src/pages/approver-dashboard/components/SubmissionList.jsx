import React, { useState, useEffect } from 'react';
import { batchAnalyzePriorities } from '../../../services/aiPriorityService';
import Icon from '../../../components/AppIcon';
import { formatDate, getStatusDisplay, getLocationDisplay } from '../../../utils/helpers';

const SubmissionList = ({ submissions, onRequestSelect, isLoading = false, error = null }) => {
  const [submissionsWithAI, setSubmissionsWithAI] = useState([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Analyze priorities when submissions change
  useEffect(() => {
    if (submissions && submissions.length > 0) {
      setIsAnalyzing(true);
      
      // Run AI analysis
      try {
        const analyzed = batchAnalyzePriorities(submissions);
        setSubmissionsWithAI(analyzed);
      } catch (error) {
        console.error('Error analyzing priorities:', error);
        setSubmissionsWithAI(submissions);
      } finally {
        setIsAnalyzing(false);
      }
    } else {
      setSubmissionsWithAI([]);
    }
  }, [submissions]);

  const getPriorityBadge = (submission) => {
    const aiPriority = submission.aiPriority || submission.priority || 'medium';
    const originalPriority = submission.originalPriority || 'medium';
    const confidence = submission.aiConfidence || 0;
    const isAIProcessed = submission.aiProcessed || submission.aiPriority;
    
    const priorityConfig = {
      urgent: { color: 'bg-red-100 text-red-800 border-red-200', label: 'Urgent', icon: '🚨' },
      high: { color: 'bg-red-100 text-red-800 border-red-200', label: 'High', icon: '⚡' },
      medium: { color: 'bg-yellow-100 text-yellow-800 border-yellow-200', label: 'Medium', icon: '📋' },
      low: { color: 'bg-green-100 text-green-800 border-green-200', label: 'Low', icon: '📝' }
    };

    const config = priorityConfig[aiPriority] || priorityConfig.medium;
    
    return (
      <div className="flex items-center gap-2">
        <span className={`px-2 py-1 rounded-full text-xs font-medium border ${config.color} flex items-center gap-1`}>
          <span>{config.icon}</span>
          {config.label}
          {isAIProcessed && (
            <span className="ml-1 text-xs bg-blue-500 text-white px-1 rounded" title="AI Processed">
              🤖
            </span>
          )}
        </span>
        
        {isAIProcessed && confidence > 0 && (
          <div className="text-xs text-muted-foreground" title={`AI Confidence: ${confidence}% - ${submission.aiReasoning}`}>
            {confidence}% confident
          </div>
        )}
      </div>
    );
  };

  if (isAnalyzing) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-center py-8">
          <div className="flex items-center space-x-3">
            <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full"></div>
            <span className="text-sm text-muted-foreground">
              🤖 AI is analyzing priorities...
            </span>
          </div>
        </div>
        
        {/* Show skeleton cards while analyzing */}
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="bg-card border border-border rounded-lg p-6 animate-pulse">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-muted rounded w-1/2"></div>
              </div>
              <div className="h-6 bg-muted rounded w-16"></div>
            </div>
            <div className="h-3 bg-muted rounded w-full mb-2"></div>
            <div className="h-3 bg-muted rounded w-2/3"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* AI Analysis Summary */}
      {submissionsWithAI.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
          <div className="flex items-center space-x-2 mb-2">
            <span className="text-blue-600">🤖</span>
            <h3 className="font-semibold text-blue-800">AI Priority Analysis Complete</h3>
          </div>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div className="text-center">
              <div className="text-red-600 font-semibold">
                {submissionsWithAI.filter(s => s.aiPriority === 'high').length}
              </div>
              <div className="text-red-600">High Priority</div>
            </div>
            <div className="text-center">
              <div className="text-yellow-600 font-semibold">
                {submissionsWithAI.filter(s => s.aiPriority === 'medium').length}
              </div>
              <div className="text-yellow-600">Medium Priority</div>
            </div>
            <div className="text-center">
              <div className="text-green-600 font-semibold">
                {submissionsWithAI.filter(s => s.aiPriority === 'low').length}
              </div>
              <div className="text-green-600">Low Priority</div>
            </div>
          </div>
        </div>
      )}

      {submissionsWithAI.map((submission) => (
        <div
          key={submission._id}
          className={`bg-card border rounded-lg p-6 hover:shadow-md transition-all cursor-pointer ${
            submission.aiPriority === 'high' ? 'border-red-200 bg-red-50/30' :
            submission.aiPriority === 'low' ? 'border-green-200 bg-green-50/30' :
            'border-border'
          }`}
          onClick={() => onRequestSelect(submission)}
        >
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <div className="flex items-center space-x-3 mb-2">
                <h3 className="font-semibold text-foreground text-lg">{submission.name}</h3>
                {getPriorityBadge(submission)}
                <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusDisplay(submission.status).color}`}>
                  {getStatusDisplay(submission.status).icon} {getStatusDisplay(submission.status).label}
                </span>
              </div>
              
              <div className="flex items-center space-x-4 text-sm text-muted-foreground mb-2">
                <span className="flex items-center space-x-1">
                  <Icon name="Calendar" size={14} />
                  <span>{formatDate(submission.createdAt)}</span>
                </span>
                <span className="flex items-center space-x-1">
                  <Icon name="Tag" size={14} />
                  <span>{submission.category}</span>
                </span>
                <span className="flex items-center space-x-1">
                  <Icon name="Hash" size={14} />
                  <span>{submission._id}</span>
                </span>
              </div>
            </div>
          </div>

          <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
            {submission.details?.description || submission.description || 'No description available'}
          </p>

          {/* Show original description if it was summarized */}
          {submission.details?.originalDescription && 
           submission.details.originalDescription !== submission.details.description && (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 mb-4">
              <div className="flex items-start space-x-2">
                <span className="text-gray-600 text-sm">📄</span>
                <div className="flex-1">
                  <h4 className="font-medium text-gray-800 text-sm mb-1">
                    Original Description (Summarized by AI)
                  </h4>
                  <p className="text-gray-700 text-sm line-clamp-3">
                    {submission.details.originalDescription}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* AI Priority Analysis Details */}
          {submission.aiReasoning && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
              <div className="flex items-start space-x-2">
                <span className="text-blue-600 text-sm">🤖</span>
                <div className="flex-1">
                  <h4 className="font-medium text-blue-800 text-sm mb-1">
                    AI Priority Analysis
                  </h4>
                  <p className="text-blue-700 text-sm mb-2">
                    <strong>Priority:</strong> {submission.aiPriority?.toUpperCase()} 
                    {submission.aiConfidence && ` (${submission.aiConfidence}% confidence)`}
                  </p>
                  <p className="text-blue-700 text-sm mb-2">
                    <strong>Reasoning:</strong> {submission.aiReasoning}
                  </p>
                  {submission.details?.aiPriorityAnalysis?.urgencyKeywords?.length > 0 && (
                    <p className="text-blue-600 text-xs">
                      <strong>Keywords:</strong> {submission.details.aiPriorityAnalysis.urgencyKeywords.join(', ')}
                    </p>
                  )}
                  {submission.details?.aiPriorityAnalysis?.riskLevel && (
                    <p className="text-blue-600 text-xs mt-1">
                      <strong>Risk Level:</strong> {submission.details.aiPriorityAnalysis.riskLevel}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4 text-sm text-muted-foreground">
              <span className="flex items-center space-x-1">
                <Icon name="MapPin" size={14} />
                <span>{getLocationDisplay(submission)}</span>
              </span>
              <span className="flex items-center space-x-1">
                <Icon name="User" size={14} />
                <span>{submission.citizenInfo?.name || submission.userInfo?.name || 'Unknown'}</span>
              </span>
            </div>
            
            <div className="flex items-center space-x-2">
              <Icon name="ChevronRight" size={16} className="text-muted-foreground" />
            </div>
          </div>
        </div>
      ))}

      {submissionsWithAI.length === 0 && !isLoading && !error && (
        <div className="text-center py-12">
          <Icon name="FileText" size={48} className="text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">No submissions found</h3>
          <p className="text-muted-foreground">
            No requests or complaints match your current filters.
          </p>
        </div>
      )}
    </div>
  );
};

export default SubmissionList;