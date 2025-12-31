import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { SignedIn, SignedOut, RedirectToSignIn } from "@clerk/clerk-react";

// Import only existing pages - checking actual file names
import Homepage from "./pages/Homepage";
import RequestDetailApprovalModal from "./pages/request-detail-approval-modal";
import DocumentUploadReview from "./pages/document-upload-review";
import ApproverDashboard from "./pages/approver-dashboard";
import AiChatbotInterface from "./pages/ai-chatbot-interface";
import CitizenRequestTracking from "./pages/citizen-request-tracking";

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  return (
    <>
      <SignedIn>
        {children}
      </SignedIn>
      <SignedOut>
        <RedirectToSignIn />
      </SignedOut>
    </>
  );
};

// Public Route Component (accessible without authentication)
const PublicRoute = ({ children }) => {
  return children;
};

const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route 
          path="/" 
          element={
            <PublicRoute>
              <Homepage />
            </PublicRoute>
          } 
        />
        <Route 
          path="/homepage" 
          element={
            <PublicRoute>
              <Homepage />
            </PublicRoute>
          } 
        />

        {/* Protected Routes */}
        <Route 
          path="/request-detail-approval-modal" 
          element={
            <ProtectedRoute>
              <RequestDetailApprovalModal />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/document-upload-review" 
          element={
            <ProtectedRoute>
              <DocumentUploadReview />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/approver-dashboard" 
          element={
            <ProtectedRoute>
              <ApproverDashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/ai-chatbot-interface" 
          element={
            <ProtectedRoute>
              <AiChatbotInterface />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/citizen-request-tracking" 
          element={
            <ProtectedRoute>
              <CitizenRequestTracking />
            </ProtectedRoute>
          } 
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRoutes;

const RequestCard = ({ request, onClick }) => {
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getPriorityBadge = (priority) => {
    const priorityConfig = {
      urgent: { color: 'bg-red-100 text-red-800 border-red-200', label: 'Urgent' },
      high: { color: 'bg-orange-100 text-orange-800 border-orange-200', label: 'High' },
      medium: { color: 'bg-blue-100 text-blue-800 border-blue-200', label: 'Medium' },
      low: { color: 'bg-green-100 text-green-800 border-green-200', label: 'Low' }
    };

    const config = priorityConfig[priority] || priorityConfig.medium;
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium border ${config.color}`}>
        {config.label}
      </span>
    );
  };

  const getStatusDisplay = (status) => {
    const statusConfig = {
      pending: { 
        color: 'bg-yellow-100 text-yellow-800 border-yellow-200', 
        icon: '⏳', 
        label: 'Pending Review' 
      },
      'in-progress': { 
        color: 'bg-blue-100 text-blue-800 border-blue-200', 
        icon: '🔄', 
        label: 'In Progress' 
      },
      approved: { 
        color: 'bg-green-100 text-green-800 border-green-200', 
        icon: '✅', 
        label: 'Approved' 
      },
      rejected: { 
        color: 'bg-red-100 text-red-800 border-red-200', 
        icon: '❌', 
        label: 'Rejected' 
      },
      'on-hold': { 
        color: 'bg-gray-100 text-gray-800 border-gray-200', 
        icon: '⏸️', 
        label: 'On Hold' 
      },
    };

    return statusConfig[status] || statusConfig.pending;
  };

  // Helper function to get readable rejection category labels
  const getRejectionCategoryLabel = (category) => {
    const categoryLabels = {
      'incomplete_documents': 'Incomplete or Missing Documents',
      'invalid_information': 'Invalid or Incorrect Information',
      'duplicate_request': 'Duplicate Request',
      'out_of_jurisdiction': 'Outside Service Area/Jurisdiction',
      'technical_unfeasible': 'Technically Unfeasible',
      'policy_violation': 'Violates Service Policy',
      'insufficient_funds': 'Insufficient Funds/Budget',
      'other': 'Other'
    };
    
    return categoryLabels[category] || category;
  };

  const statusDisplay = getStatusDisplay(request.status);

  return (
    <div 
      className="bg-card border border-border rounded-lg p-6 hover:shadow-md transition-shadow cursor-pointer"
      onClick={() => onClick(request)}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center space-x-3 mb-2">
            <h3 className="font-semibold text-foreground text-lg">{request.name}</h3>
            <span className={`px-3 py-1 rounded-full text-xs font-medium border ${statusDisplay.color}`}>
              {statusDisplay.icon} {statusDisplay.label}
            </span>
          </div>
          
          <div className="flex items-center space-x-4 text-sm text-muted-foreground mb-2">
            <span className="flex items-center space-x-1">
              <Icon name="Calendar" size={14} />
              <span>{formatDate(request.createdAt)}</span>
            </span>
            <span className="flex items-center space-x-1">
              <Icon name="Tag" size={14} />
              <span>{request.category}</span>
            </span>
            <span className="flex items-center space-x-1">
              <Icon name="Hash" size={14} />
              <span>{request._id}</span>
            </span>
          </div>
        </div>
      </div>

      <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
        {request.details?.description || 'No description available'}
      </p>

      {/* Show rejection reason if status is rejected */}
      {request.status === 'rejected' && request.rejectionDetails && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
          <div className="flex items-start space-x-2">
            <Icon name="AlertTriangle" size={16} className="text-red-600 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <h4 className="font-medium text-red-800 text-sm mb-1">
                Rejection Reason
              </h4>
              <p className="text-red-700 text-sm mb-2">
                <strong>Category:</strong> {getRejectionCategoryLabel(request.rejectionDetails.category)}
              </p>
              <p className="text-red-700 text-sm">
                <strong>Details:</strong> {request.rejectionDetails.reason}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4 text-sm text-muted-foreground">
          <span className="flex items-center space-x-1">
            <Icon name="MapPin" size={14} />
            <span>{request.details?.address || request.location?.street || 'No address'}</span>
          </span>
        </div>
        
        <div className="flex items-center space-x-2">
          {getPriorityBadge(request.priority)}
          <Icon name="ChevronRight" size={16} className="text-muted-foreground" />
        </div>
      </div>
    </div>
  );
};
