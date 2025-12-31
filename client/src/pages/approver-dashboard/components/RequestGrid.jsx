import React, { useState, useMemo } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Select from '../../../components/ui/Select';
import RequestCard from './RequestCard';

const RequestGrid = ({ 
  requests = [], 
  onRequestClick, 
  onQuickAction, 
  onBulkAction,
  loading = false 
}) => {
  const [selectedRequests, setSelectedRequests] = useState(new Set());
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  const sortOptions = [
    { value: 'date', label: 'Submission Date' },
    { value: 'status', label: 'Status' },
    { value: 'department', label: 'Department' },
    { value: 'citizen', label: 'Citizen Name' }
  ];

  const sortedRequests = useMemo(() => {
    const sorted = [...requests]?.sort((a, b) => {
      let aValue, bValue;

      switch (sortBy) {
        case 'date':
          aValue = new Date(a.submissionDate);
          bValue = new Date(b.submissionDate);
          break;
        case 'status':
          aValue = a?.status;
          bValue = b?.status;
          break;
        case 'department':
          aValue = a?.department;
          bValue = b?.department;
          break;
        case 'citizen':
          aValue = a?.citizenName;
          bValue = b?.citizenName;
          break;
        default:
          return 0;
      }

      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return sorted;
  }, [requests, sortBy, sortOrder]);

  const paginatedRequests = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return sortedRequests?.slice(startIndex, startIndex + itemsPerPage);
  }, [sortedRequests, currentPage]);

  const totalPages = Math.ceil(sortedRequests?.length / itemsPerPage);

  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedRequests(new Set(paginatedRequests.map(r => r.id)));
    } else {
      setSelectedRequests(new Set());
    }
  };

  const handleRequestSelection = (requestId, checked) => {
    const newSelected = new Set(selectedRequests);
    if (checked) {
      newSelected?.add(requestId);
    } else {
      newSelected?.delete(requestId);
    }
    setSelectedRequests(newSelected);
  };

  const handleBulkApprove = () => {
    onBulkAction?.(Array.from(selectedRequests), 'approve');
    setSelectedRequests(new Set());
  };

  const handleBulkReject = () => {
    onBulkAction?.(Array.from(selectedRequests), 'reject');
    setSelectedRequests(new Set());
  };

  const handleSortChange = (newSortBy) => {
    if (sortBy === newSortBy) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(newSortBy);
      setSortOrder('desc');
    }
    setCurrentPage(1);
  };

  const isAllSelected = paginatedRequests?.length > 0 && 
    paginatedRequests?.every(request => selectedRequests?.has(request?.id));
  const isPartiallySelected = paginatedRequests?.some(request => selectedRequests?.has(request?.id)) && 
    !isAllSelected;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center space-x-2">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
          <span className="text-muted-foreground">Loading requests...</span>
        </div>
      </div>
    );
  }

  if (requests?.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <Icon name="Inbox" size={48} className="text-muted-foreground mb-4" />
        <h3 className="text-lg font-medium text-foreground mb-2">No requests found</h3>
        <p className="text-muted-foreground">Try adjusting your filters to see more results.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header with sorting and bulk actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={isAllSelected}
              ref={(el) => {
                if (el) el.indeterminate = isPartiallySelected;
              }}
              onChange={(e) => handleSelectAll(e?.target?.checked)}
              className="w-4 h-4 text-primary bg-background border-border rounded focus:ring-primary focus:ring-2"
            />
            <span className="text-sm text-muted-foreground">
              {selectedRequests?.size > 0 
                ? `${selectedRequests?.size} selected`
                : `${sortedRequests?.length} requests`
              }
            </span>
          </div>

          {selectedRequests?.size > 0 && (
            <div className="flex items-center space-x-2">
              <Button
                variant="success"
                size="sm"
                onClick={handleBulkApprove}
                iconName="Check"
                iconPosition="left"
              >
                Approve ({selectedRequests?.size})
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleBulkReject}
                iconName="X"
                iconPosition="left"
              >
                Reject ({selectedRequests?.size})
              </Button>
            </div>
          )}
        </div>

        <div className="flex items-center space-x-2">
          <Select
            options={sortOptions}
            value={sortBy}
            onChange={handleSortChange}
            className="w-48"
          />
          <button
            onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
            className="p-2 rounded-lg hover:bg-muted transition-colors"
            title={`Sort ${sortOrder === 'asc' ? 'Descending' : 'Ascending'}`}
          >
            <Icon name={sortOrder === 'asc' ? 'ArrowUp' : 'ArrowDown'} size={16} />
          </button>
        </div>
      </div>
      {/* Request Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {paginatedRequests?.map((request) => (
          <RequestCard
            key={request?.id}
            request={request}
            onRequestClick={onRequestClick}
            onQuickAction={onQuickAction}
            isSelected={selectedRequests?.has(request?.id)}
            onSelectionChange={handleRequestSelection}
          />
        ))}
      </div>
      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-4">
          <div className="text-sm text-muted-foreground">
            Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, sortedRequests?.length)} of {sortedRequests?.length} requests
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              iconName="ChevronLeft"
            >
              Previous
            </Button>
            
            <div className="flex items-center space-x-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (currentPage <= 3) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = currentPage - 2 + i;
                }

                return (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`w-8 h-8 rounded text-sm font-medium transition-colors ${
                      currentPage === pageNum
                        ? 'bg-primary text-primary-foreground'
                        : 'hover:bg-muted text-foreground'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              iconName="ChevronRight"
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default RequestGrid;