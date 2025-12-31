import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@clerk/clerk-react';
import { fetchSubmissions, updateSubmission } from '../../api/submissionService';

// Import your UI components
import RoleBasedHeader from '../../components/ui/RoleBasedHeader';
import FilterSidebar from './components/FilterSidebar';
import StatsOverview from './components/StatsOverview';
import RequestGrid from './components/RequestGrid';
import RequestDetailModal from './components/RequestDetailModal';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

const ApproverDashboard = () => {
  const navigate = useNavigate();
  const { getToken } = useAuth();

  // State Management
  const [requests, setRequests] = useState([]);
  const [filteredRequests, setFilteredRequests] = useState([]);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filters, setFilters] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [retryCount, setRetryCount] = useState(0);
  const [submissions, setSubmissions] = useState([]);

  // --- Data Fetching Effect ---
  useEffect(() => {
    const loadSubmissions = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const token = await getToken();
        if (!token) {
          throw new Error('Authentication token not available. Please log in again.');
        }
        
        const response = await fetchSubmissions(token);
        const submissions = response?.data || [];
        
        setRequests(submissions);
        setFilteredRequests(submissions);
        setSubmissions(submissions);
        
        console.log('Loaded submissions:', submissions.length);
      } catch (error) {
        console.error('Failed to fetch submissions:', error);
        setError(error.message || 'Failed to load submissions');
        
        // Auto-retry up to 3 times for server errors
        if (error.message.includes('Server error') && retryCount < 3) {
          setTimeout(() => {
            setRetryCount(prev => prev + 1);
            loadSubmissions();
          }, 2000 * (retryCount + 1)); // Exponential backoff
        }
      } finally {
        setLoading(false);
      }
    };
    loadSubmissions();
  }, [getToken]);

  // Transform backend data to match frontend expectations
  const transformRequests = (rawRequests) => {
    return rawRequests.map(request => ({
      id: request._id,
      requestId: request._id,
      citizenName: request.details?.contactName || 'Anonymous User',
      citizenContact: request.details?.contactPhone || 'N/A',
      requestType: request.details?.requestType || request.type,
      utilityCategory: request.category?.toLowerCase(),
      department: request.category,
      municipality: request.details?.municipality || 'Chennai Municipal Corporation',
      description: request.details?.description || 'No description provided',
      status: request.status?.toLowerCase(),
      submissionDate: request.createdAt,
      expectedCompletion: new Date(request.createdAt).getTime() + (7 * 24 * 60 * 60 * 1000), // 7 days from submission
      documentsCount: request.files?.length || 0,
      // Remove priority completely
      priority: null,
      // Keep original data for filtering
      originalData: request
    }));
  };

  // --- Filtering Effect ---
  useEffect(() => {
    let filtered = [...requests];
    
    console.log('Filtering with:', filters);
    console.log('Total requests before filtering:', requests.length);
    
    // Apply search query filter
    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      filtered = filtered.filter(request =>
        request._id?.toLowerCase().includes(query) ||
        request.details?.description?.toLowerCase().includes(query) ||
        request.details?.address?.toLowerCase().includes(query) ||
        request.details?.accountNumber?.toLowerCase().includes(query) ||
        request.details?.contactName?.toLowerCase().includes(query)
      );
      console.log('After search filter:', filtered.length);
    }

    // Apply municipality filter
    if (filters.municipality && filters.municipality.trim() !== '') {
      const municipalityFilter = filters.municipality.toLowerCase().trim();
      filtered = filtered.filter(request => {
        const requestMunicipality = request.details?.municipality || request.municipality || 'Chennai Municipal Corporation';
        const matches = requestMunicipality.toLowerCase().includes(municipalityFilter);
        console.log(`Municipality check: "${requestMunicipality}" includes "${municipalityFilter}"? ${matches}`);
        return matches;
      });
      console.log('After municipality filter:', filtered.length);
    }

    // Apply department/category filter
    if (filters.department) {
      filtered = filtered.filter(request => 
        request.category?.toLowerCase() === filters.department.toLowerCase()
      );
    }

    // Apply status filter
    if (filters.status) {
      filtered = filtered.filter(request => 
        request.status?.toLowerCase() === filters.status.toLowerCase()
      );
    }

    // Apply utility categories filter
    if (filters.utilityCategories && filters.utilityCategories.length > 0) {
      filtered = filtered.filter(request => 
        filters.utilityCategories.includes(request.category?.toLowerCase())
      );
    }

    // Apply date range filter
    if (filters.dateRange) {
      const now = new Date();
      const filterDate = new Date();

      switch (filters.dateRange) {
        case 'today':
          filterDate.setHours(0, 0, 0, 0);
          filtered = filtered.filter(request => 
            new Date(request.createdAt) >= filterDate
          );
          break;
        case 'week':
          filterDate.setDate(now.getDate() - 7);
          filtered = filtered.filter(request => 
            new Date(request.createdAt) >= filterDate
          );
          break;
        case 'month':
          filterDate.setMonth(now.getMonth() - 1);
          filtered = filtered.filter(request => 
            new Date(request.createdAt) >= filterDate
          );
          break;
        case 'quarter':
          filterDate.setMonth(now.getMonth() - 3);
          filtered = filtered.filter(request => 
            new Date(request.createdAt) >= filterDate
          );
          break;
      }
    }

    // Transform the filtered data for display
    const transformedRequests = transformRequests(filtered);
    setFilteredRequests(transformedRequests);
  }, [filters, requests]);

  // Enhanced filtering
  const getFilteredSubmissions = () => {
    if (!submissions) return [];

    return submissions.filter(submission => {
      return true;
    });
  };

  // --- Action Handlers ---
  const handleRequestClick = (request) => {
    console.log('Request clicked:', request); // Debug log
    setSelectedRequest(request);
    setIsModalOpen(true);
  };
  
  const handleQuickAction = async (requestId, action) => {
    setLoading(true);
    try {
      const token = await getToken();
      // NOTE: You'll get the real approverId from the logged-in user's Clerk session
      const placeholderApproverId = "66cda2f2939973270b24045f"; 

      const updateData = {
        status: action === 'approve' ? 'Approved' : 'Rejected',
        approverId: placeholderApproverId,
      };

      const response = await updateSubmission(requestId, updateData, token);

      // Update the original requests array with the new data
      setRequests(prev => prev.map(req => {
        if (req._id === requestId) {
          return {
            ...req,
            status: updateData.status,
            approverId: updateData.approverId,
            updatedAt: new Date().toISOString()
          };
        }
        return req;
      }));
      
      // Also update submissions state
      setSubmissions(prev => prev.map(sub => {
        if (sub._id === requestId) {
          return {
            ...sub,
            status: updateData.status,
            approverId: updateData.approverId,
            updatedAt: new Date().toISOString()
          };
        }
        return sub;
      }));
      
      // Show success notification
      setNotifications(prev => [...prev, { 
        id: Date.now(), 
        message: `Request ${action}d successfully.`, 
        type: 'success' 
      }]);
      
      // Auto-remove notification after 3 seconds
      setTimeout(() => {
        setNotifications(prev => prev.filter(notif => notif.id !== Date.now()));
      }, 3000);
      
    } catch (err) {
      console.error("Failed to update submission:", err);
      setNotifications(prev => [...prev, { 
        id: Date.now(), 
        message: `Failed to ${action} request: ${err.message}`, 
        type: 'error' 
      }]);
      
      // Auto-remove error notification after 5 seconds
      setTimeout(() => {
        setNotifications(prev => prev.filter(notif => notif.id !== Date.now()));
      }, 5000);
    } finally {
      setLoading(false);
    }
  };
  
  // Other handlers
  const handleApprove = (requestId) => handleQuickAction(requestId, 'approve');
  const handleReject = (requestId) => handleQuickAction(requestId, 'reject');
  const handleFiltersChange = (newFilters) => setFilters(newFilters);
  const toggleSidebar = () => setIsSidebarCollapsed(!isSidebarCollapsed);

  // --- Render Logic ---
  if (loading && requests.length === 0) { // Show initial loading spinner
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-foreground">Loading Submissions...</h2>
        </div>
      </div>
    );
  }

  if (error && !loading && requests.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <RoleBasedHeader
          userRole="approver"
          userName="Approver"
          onToggleSidebar={() => {}}
        />
        
        <div className="pt-16 flex items-center justify-center min-h-[calc(100vh-4rem)]">
          <div className="text-center max-w-md mx-auto p-6">
            <div className="bg-red-50 border border-red-200 rounded-lg p-6">
              <Icon name="AlertTriangle" size={48} className="text-red-600 mx-auto mb-4" />
              <h2 className="text-lg font-semibold text-red-800 mb-2">
                Unable to Load Dashboard
              </h2>
              <p className="text-sm text-red-600 mb-4">
                {error}
              </p>
              <div className="space-y-2">
                <button
                  onClick={() => {
                    setRetryCount(0);
                    loadSubmissions();
                  }}
                  className="w-full bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  Try Again
                </button>
                <button
                  onClick={() => window.location.reload()}
                  className="w-full bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  Reload Page
                </button>
              </div>
              {retryCount > 0 && (
                <p className="text-xs text-gray-500 mt-2">
                  Retry attempt: {retryCount}/3
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Calculate stats from live data
  const dashboardStats = {
    totalRequests: requests.length,
    pendingReview: requests.filter(r => r.status === 'Pending').length,
    inProgress: requests.filter(r => r.status === 'In Progress').length,
    approved: requests.filter(r => r.status === 'Approved').length,
    rejected: requests.filter(r => r.status === 'Rejected').length,
    averageProcessingTime: '2.4 days'
  };

  return (
    <div className="min-h-screen bg-background">
      <RoleBasedHeader userRole="official" userName="Approver" onToggleSidebar={toggleSidebar} />
      <div className="flex pt-16">
        <FilterSidebar
          isCollapsed={isSidebarCollapsed}
          onToggle={toggleSidebar}
          onFiltersChange={handleFiltersChange}
          submissions={submissions}
        />
        <main className={`flex-1 transition-all duration-300 ${isSidebarCollapsed ? 'ml-16' : 'ml-80'}`}>
          <div className="p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-2xl font-bold text-foreground">Approver Dashboard</h1>
                <p className="text-muted-foreground">
                  Manage and review citizen requests and complaints
                </p>
              </div>
              
              <Button
                variant="outline"
                onClick={() => window.location.reload()}
                iconName="RotateCcw"
                iconPosition="left"
                loading={loading}
              >
                Refresh
              </Button>
            </div>

            <StatsOverview stats={dashboardStats} requests={requests} />
            
            <div className="bg-card border border-border rounded-lg p-6 mt-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-foreground">
                  Citizen Requests ({filteredRequests.length})
                </h2>
                
                <div className="flex items-center space-x-3">
                  <Input
                    placeholder="Search requests..."
                    value={filters.searchQuery || ''}
                    onChange={(e) => handleFiltersChange({ ...filters, searchQuery: e.target.value })}
                    className="w-64"
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleFiltersChange({
                      municipality: '',
                      department: '',
                      status: '',
                      dateRange: '',
                      utilityCategories: [],
                      searchQuery: ''
                    })}
                  >
                    Clear Filters
                  </Button>
                </div>
              </div>
              
              <RequestGrid
                requests={filteredRequests}
                onRequestClick={handleRequestClick}
                onQuickAction={handleQuickAction}
                loading={loading}
              />
            </div>
          </div>
        </main>
      </div>
      <RequestDetailModal
        request={selectedRequest}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onApprove={handleApprove}
        onReject={handleReject}
      />
      {/* Notifications */}
      <div className="fixed top-20 right-4 z-50 space-y-2">
        {notifications.map((notification) => (
          <div
            key={notification.id}
            className={`p-4 rounded-lg shadow-lg border animate-smooth-fade-in ${
              notification.type === 'success' 
                ? 'bg-success text-success-foreground border-success' 
                : 'bg-error text-error-foreground border-error'
            }`}
          >
            <div className="flex items-center space-x-2">
              <Icon 
                name={notification.type === 'success' ? 'CheckCircle' : 'XCircle'} 
                size={16} 
              />
              <span className="text-sm font-medium">{notification.message}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ApproverDashboard;