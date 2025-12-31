import React, { useState, useReducer } from 'react';
import Icon from '../AppIcon';
import Button from './Button';
import Input from './Input';
import Select from './Select';
import { Checkbox } from './Checkbox';

const initialFilterState = {
  search: '',
  status: '',
  priority: '',
  department: '',
  dateRange: '',
  requestType: '',
  assignedTo: '',
  tags: []
};

const filterReducer = (state, action) => {
  switch (action?.type) {
    case 'SET_FILTER':
      return { ...state, [action?.field]: action?.value };
    case 'TOGGLE_TAG':
      const tags = state?.tags?.includes(action?.tag)
        ? state?.tags?.filter(tag => tag !== action?.tag)
        : [...state?.tags, action?.tag];
      return { ...state, tags };
    case 'RESET_FILTERS':
      return initialFilterState;
    case 'APPLY_PRESET':
      return { ...state, ...action?.preset };
    default:
      return state;
  }
};

const OfficialFilterSidebar = ({ 
  isOpen = true, 
  onToggle, 
  onFiltersChange,
  className = '' 
}) => {
  const [filters, dispatch] = useReducer(filterReducer, initialFilterState);
  const [activePreset, setActivePreset] = useState('');

  const statusOptions = [
    { value: '', label: 'All Statuses' },
    { value: 'pending', label: 'Pending Review' },
    { value: 'in-progress', label: 'In Progress' },
    { value: 'approved', label: 'Approved' },
    { value: 'rejected', label: 'Rejected' },
    { value: 'on-hold', label: 'On Hold' }
  ];

  const priorityOptions = [
    { value: '', label: 'All Priorities' },
    { value: 'urgent', label: 'Urgent' },
    { value: 'high', label: 'High' },
    { value: 'medium', label: 'Medium' },
    { value: 'low', label: 'Low' }
  ];

  const departmentOptions = [
    { value: '', label: 'All Departments' },
    { value: 'municipal', label: 'Municipal Services' },
    { value: 'health', label: 'Health Department' },
    { value: 'education', label: 'Education' },
    { value: 'transport', label: 'Transportation' },
    { value: 'revenue', label: 'Revenue' }
  ];

  const requestTypeOptions = [
    { value: '', label: 'All Request Types' },
    { value: 'license', label: 'License Application' },
    { value: 'certificate', label: 'Certificate Request' },
    { value: 'complaint', label: 'Complaint' },
    { value: 'permit', label: 'Permit Application' },
    { value: 'renewal', label: 'Renewal Request' }
  ];

  const dateRangeOptions = [
    { value: '', label: 'All Time' },
    { value: 'today', label: 'Today' },
    { value: 'week', label: 'This Week' },
    { value: 'month', label: 'This Month' },
    { value: 'quarter', label: 'This Quarter' }
  ];

  const assignedToOptions = [
    { value: '', label: 'All Assignees' },
    { value: 'me', label: 'Assigned to Me' },
    { value: 'unassigned', label: 'Unassigned' },
    { value: 'team', label: 'My Team' }
  ];

  const availableTags = [
    'Urgent Review',
    'Missing Documents',
    'Follow-up Required',
    'External Approval',
    'Citizen Query',
    'System Issue'
  ];

  const filterPresets = [
    {
      id: 'my-pending',
      name: 'My Pending',
      icon: 'Clock',
      preset: { status: 'pending', assignedTo: 'me' }
    },
    {
      id: 'urgent-today',
      name: 'Urgent Today',
      icon: 'AlertTriangle',
      preset: { priority: 'urgent', dateRange: 'today' }
    },
    {
      id: 'needs-review',
      name: 'Needs Review',
      icon: 'Eye',
      preset: { status: 'pending', tags: ['Urgent Review'] }
    }
  ];

  const handleFilterChange = (field, value) => {
    dispatch({ type: 'SET_FILTER', field, value });
    const newFilters = { ...filters, [field]: value };
    onFiltersChange?.(newFilters);
  };

  const handleTagToggle = (tag) => {
    dispatch({ type: 'TOGGLE_TAG', tag });
    const newTags = filters?.tags?.includes(tag)
      ? filters?.tags?.filter(t => t !== tag)
      : [...filters?.tags, tag];
    onFiltersChange?.({ ...filters, tags: newTags });
  };

  const handleResetFilters = () => {
    dispatch({ type: 'RESET_FILTERS' });
    setActivePreset('');
    onFiltersChange?.(initialFilterState);
  };

  const handlePresetClick = (preset) => {
    dispatch({ type: 'APPLY_PRESET', preset: preset?.preset });
    setActivePreset(preset?.id);
    onFiltersChange?.({ ...filters, ...preset?.preset });
  };

  const getActiveFiltersCount = () => {
    return Object.entries(filters)?.reduce((count, [key, value]) => {
      if (key === 'tags') return count + value?.length;
      return count + (value ? 1 : 0);
    }, 0);
  };

  const sidebarContent = (
    <div className="h-full flex flex-col bg-card border-r border-border">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center space-x-2">
          <Icon name="Filter" size={20} className="text-primary" />
          <h2 className="font-semibold text-foreground">Filters</h2>
          {getActiveFiltersCount() > 0 && (
            <span className="bg-primary text-primary-foreground text-xs px-2 py-1 rounded-full">
              {getActiveFiltersCount()}
            </span>
          )}
        </div>
        {onToggle && (
          <button
            onClick={onToggle}
            className="p-1 rounded hover:bg-muted transition-colors lg:hidden"
          >
            <Icon name="X" size={16} />
          </button>
        )}
      </div>

      {/* Filter Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Quick Presets */}
        <div>
          <h3 className="text-sm font-medium text-foreground mb-3">Quick Filters</h3>
          <div className="space-y-2">
            {filterPresets?.map((preset) => (
              <button
                key={preset?.id}
                onClick={() => handlePresetClick(preset)}
                className={`w-full flex items-center space-x-3 p-3 rounded-lg text-left transition-colors ${
                  activePreset === preset?.id
                    ? 'bg-primary text-primary-foreground'
                    : 'hover:bg-muted text-foreground'
                }`}
              >
                <Icon name={preset?.icon} size={16} />
                <span className="text-sm font-medium">{preset?.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Search */}
        <div>
          <Input
            label="Search Requests"
            type="search"
            placeholder="Search by ID, citizen name..."
            value={filters?.search}
            onChange={(e) => handleFilterChange('search', e?.target?.value)}
          />
        </div>

        {/* Status Filter */}
        <div>
          <Select
            label="Status"
            options={statusOptions}
            value={filters?.status}
            onChange={(value) => handleFilterChange('status', value)}
          />
        </div>

        {/* Priority Filter */}
        <div>
          <Select
            label="Priority"
            options={priorityOptions}
            value={filters?.priority}
            onChange={(value) => handleFilterChange('priority', value)}
          />
        </div>

        {/* Department Filter */}
        <div>
          <Select
            label="Department"
            options={departmentOptions}
            value={filters?.department}
            onChange={(value) => handleFilterChange('department', value)}
          />
        </div>

        {/* Request Type Filter */}
        <div>
          <Select
            label="Request Type"
            options={requestTypeOptions}
            value={filters?.requestType}
            onChange={(value) => handleFilterChange('requestType', value)}
          />
        </div>

        {/* Date Range Filter */}
        <div>
          <Select
            label="Date Range"
            options={dateRangeOptions}
            value={filters?.dateRange}
            onChange={(value) => handleFilterChange('dateRange', value)}
          />
        </div>

        {/* Assigned To Filter */}
        <div>
          <Select
            label="Assigned To"
            options={assignedToOptions}
            value={filters?.assignedTo}
            onChange={(value) => handleFilterChange('assignedTo', value)}
          />
        </div>

        {/* Tags Filter */}
        <div>
          <h3 className="text-sm font-medium text-foreground mb-3">Tags</h3>
          <div className="space-y-2">
            {availableTags?.map((tag) => (
              <Checkbox
                key={tag}
                label={tag}
                checked={filters?.tags?.includes(tag)}
                onChange={() => handleTagToggle(tag)}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-border">
        <Button
          variant="outline"
          fullWidth
          onClick={handleResetFilters}
          iconName="RotateCcw"
          iconPosition="left"
        >
          Reset Filters
        </Button>
      </div>
    </div>
  );

  // Desktop sidebar
  if (window.innerWidth >= 1024) {
    return (
      <aside className={`fixed left-0 top-16 bottom-0 w-80 z-40 transition-transform duration-300 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      } ${className}`}>
        {sidebarContent}
      </aside>
    );
  }

  // Mobile drawer
  return (
    <>
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onToggle}
        />
      )}
      <aside className={`fixed left-0 top-16 bottom-0 w-80 z-50 transition-transform duration-300 lg:hidden ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      } ${className}`}>
        {sidebarContent}
      </aside>
    </>
  );
};

export default OfficialFilterSidebar;