import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@clerk/clerk-react';
import { fetchSubmissions } from '../../api/submissionService';
import RoleBasedHeader from '../../components/ui/RoleBasedHeader';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';

const CitizenRequestTracking = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { getToken } = useAuth();
  const [requests, setRequests] = useState([]);
  const [filteredRequests, setFilteredRequests] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load real submissions from database
  useEffect(() => {
    const loadRequests = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        const token = await getToken();
        if (!token) {
          throw new Error('Authentication token not found');
        }

        const response = await fetchSubmissions(token);
        
        if (response.success && response.data) {
          // Transform backend data to match frontend expectations
          const transformedRequests = response.data.map(submission => ({
            id: submission._id,
            type: submission.type,
            category: submission.category,
            description: submission.details?.description || 'No description provided',
            status: submission.status?.toLowerCase() || 'pending',
            submittedAt: new Date(submission.createdAt),
            lastUpdated: new Date(submission.updatedAt || submission.createdAt),
            estimatedCompletion: new Date(submission.createdAt).getTime() + (7 * 24 * 60 * 60 * 1000), // 7 days from submission
            documents: submission.files?.map(file => file.fileName) || [],
            accountNumber: submission.details?.accountNumber,
            address: submission.details?.address,
            contactPhone: submission.details?.contactPhone,
            contactEmail: submission.details?.contactEmail,
            issueDate: submission.details?.issueDate,
            statusHistory: [
              { 
                status: submission.status?.toLowerCase() || 'pending', 
                date: new Date(submission.createdAt), 
                note: `Request submitted successfully via AI assistant` 
              }
            ]
          }));

          setRequests(transformedRequests);
          setFilteredRequests(transformedRequests);
        } else {
          setRequests([]);
          setFilteredRequests([]);
        }
      } catch (err) {
        console.error('Failed to load submissions:', err);
        setError(err.message);
        setRequests([]);
        setFilteredRequests([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadRequests();
  }, [getToken]);

  // Filter requests based on search term and status
  useEffect(() => {
    let filtered = requests;

    if (searchTerm) {
      filtered = filtered.filter(request => 
        request.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        request.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        request.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (request.accountNumber && request.accountNumber.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (request.address && request.address.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(request => request.status === statusFilter);
    }

    setFilteredRequests(filtered);
  }, [searchTerm, statusFilter, requests]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'approved':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'in progress':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending':
        return 'Clock';
      case 'approved':
        return 'CheckCircle';
      case 'rejected':
        return 'XCircle';
      case 'in progress':
        return 'Loader';
      default:
        return 'HelpCircle';
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <RoleBasedHeader userRole="citizen" userName="Citizen" />
        <div className="pt-16 flex items-center justify-center h-96">
          <div className="text-center">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <h2 className="text-xl font-semibold text-foreground">Loading your requests...</h2>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <RoleBasedHeader userRole="citizen" userName="Citizen" />
        <div className="pt-16 flex items-center justify-center h-96">
          <div className="text-center text-error-foreground">
            <Icon name="XCircle" size={48} className="mx-auto mb-4" />
            <h2 className="text-xl font-semibold">Failed to Load Requests</h2>
            <p className="text-sm mb-4">{error}</p>
            <Button onClick={() => window.location.reload()} variant="outline">
              Retry
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <RoleBasedHeader userRole="citizen" userName="Citizen" />
      
      <div className="pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">Track My Requests</h1>
            <p className="text-muted-foreground">
              Monitor the status and progress of your service requests and complaints
            </p>
          </div>

          {/* Search and Filters */}
          <div className="bg-card border border-border rounded-lg p-6 mb-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Search by request ID, category, or description..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
              <div className="flex gap-2">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                  <option value="in progress">In Progress</option>
                </select>
                <Button
                  onClick={() => {
                    setSearchTerm('');
                    setStatusFilter('all');
                  }}
                  variant="outline"
                >
                  Clear
                </Button>
              </div>
            </div>
          </div>

          {/* Results Summary */}
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-foreground">
                Your Requests ({filteredRequests.length})
              </h2>
              <Button
                onClick={() => navigate('/ai-chatbot-interface')}
                variant="default"
                className="flex items-center gap-2"
              >
                <Icon name="Plus" size={16} />
                Submit New Request
              </Button>
            </div>
          </div>

          {/* Requests List */}
          {filteredRequests.length === 0 ? (
            <div className="bg-card border border-border rounded-lg p-12 text-center">
              <Icon name="Inbox" size={48} className="mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">No requests found</h3>
              <p className="text-muted-foreground mb-4">
                {searchTerm || statusFilter !== 'all' 
                  ? 'Try adjusting your search or filters'
                  : 'You haven\'t submitted any requests yet'
                }
              </p>
              {!searchTerm && statusFilter === 'all' && (
                <Button
                  onClick={() => navigate('/ai-chatbot-interface')}
                  variant="default"
                >
                  Submit Your First Request
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredRequests.map((request) => (
                <div
                  key={request.id}
                  className="bg-card border border-border rounded-lg p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(request.status)}`}>
                          <Icon name={getStatusIcon(request.status)} size={14} className="mr-1" />
                          {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          ID: {request.id}
                        </span>
                      </div>
                      
                      <h3 className="text-lg font-semibold text-foreground mb-1">
                        {request.type} - {request.category}
                      </h3>
                      
                      <p className="text-muted-foreground mb-3">
                        {request.description}
                      </p>

                      {/* Request Details */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        {request.accountNumber && (
                          <div>
                            <span className="text-sm font-medium text-muted-foreground">Account Number:</span>
                            <span className="ml-2 text-sm">{request.accountNumber}</span>
                          </div>
                        )}
                        {request.address && (
                          <div>
                            <span className="text-sm font-medium text-muted-foreground">Address:</span>
                            <span className="ml-2 text-sm">{request.address}</span>
                          </div>
                        )}
                        {request.contactPhone && (
                          <div>
                            <span className="text-sm font-medium text-muted-foreground">Contact:</span>
                            <span className="ml-2 text-sm">{request.contactPhone}</span>
                          </div>
                        )}
                        {request.issueDate && (
                          <div>
                            <span className="text-sm font-medium text-muted-foreground">Issue Date:</span>
                            <span className="ml-2 text-sm">{request.issueDate}</span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span>Submitted: {formatDate(request.submittedAt)}</span>
                        <span>Last Updated: {formatDate(request.lastUpdated)}</span>
                        {request.estimatedCompletion && (
                          <span>Estimated Completion: {formatDate(request.estimatedCompletion)}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Status History */}
                  {request.statusHistory && request.statusHistory.length > 0 && (
                    <div className="border-t border-border pt-4">
                      <h4 className="text-sm font-medium text-foreground mb-2">Status History</h4>
                      <div className="space-y-2">
                        {request.statusHistory.map((history, index) => (
                          <div key={index} className="flex items-center gap-2 text-sm">
                            <div className="w-2 h-2 bg-primary rounded-full"></div>
                            <span className="text-muted-foreground">
                              {formatDate(history.date)}:
                            </span>
                            <span className="capitalize">{history.status}</span>
                            {history.note && (
                              <span className="text-muted-foreground">- {history.note}</span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CitizenRequestTracking;
