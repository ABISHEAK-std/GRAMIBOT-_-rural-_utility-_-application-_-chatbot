import React, { useState, useEffect } from 'react';
import { useAuth } from '@clerk/clerk-react';
import { getSubmissions } from '../../../api/submissionService';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import { Checkbox } from '../../../components/ui/Checkbox';

const FilterSidebar = ({ onFiltersChange, isCollapsed = false, onToggle, submissions = [] }) => {
  const { getToken } = useAuth();
  const [filters, setFilters] = useState({
    municipality: '',
    department: '',
    status: '',
    dateRange: '',
    utilityCategories: [],
    searchQuery: ''
  });

  const [dynamicCounts, setDynamicCounts] = useState({
    municipalities: {},
    departments: {},
    statuses: {},
    utilityCategories: {}
  });

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch submissions data and calculate dynamic counts
  useEffect(() => {
    const fetchSubmissionsAndCalculateCounts = async () => {
      try {
        setError(null); // Clear any previous errors
        const token = await getToken();
        const response = await getSubmissions(token);
        const submissions = response.data || [];

        // Calculate counts for each filter category
        const counts = {
          municipalities: {},
          departments: {},
          statuses: {},
          utilityCategories: {}
        };

        submissions.forEach(submission => {
          // Extract municipality from address with better logic
          let municipality = 'Unknown';
          if (submission.details?.address) {
            const address = submission.details.address.toLowerCase();
            
            // Define city mappings for better recognition
            const cityMappings = {
              'chennai': 'Chennai Municipality',
              'mumbai': 'Mumbai Municipal Corporation',
              'pune': 'Pune Municipal Corporation', 
              'nagpur': 'Nagpur Municipal Corporation',
              'nashik': 'Nashik Municipal Corporation',
              'aurangabad': 'Aurangabad Municipal Corporation',
              'delhi': 'Delhi Municipal Corporation',
              'bangalore': 'Bangalore Municipal Corporation',
              'hyderabad': 'Hyderabad Municipal Corporation',
              'kolkata': 'Kolkata Municipal Corporation'
            };

            // Check for city keywords in address
            for (const [city, municipalityName] of Object.entries(cityMappings)) {
              if (address.includes(city)) {
                municipality = municipalityName;
                break;
              }
            }

            // If no known city found, try to extract from address parts
            if (municipality === 'Unknown') {
              const addressParts = submission.details.address.split(',').map(part => part.trim());
              // Take the second-to-last part as potential municipality
              if (addressParts.length >= 2) {
                const potentialCity = addressParts[addressParts.length - 2];
                municipality = `${potentialCity.charAt(0).toUpperCase()}${potentialCity.slice(1).toLowerCase()} Municipality`;
              }
            }
          }
          
          counts.municipalities[municipality] = (counts.municipalities[municipality] || 0) + 1;

          // Department counts (map category to department)
          const departmentMap = {
            'Water': 'water',
            'Electricity': 'electricity', 
            'Sanitation': 'sanitation',
            'Government Documents': 'documents',
            'Gas': 'gas',
            'Other Facilities': 'facilities'
          };
          const department = departmentMap[submission.category] || 'other';
          counts.departments[department] = (counts.departments[department] || 0) + 1;

          // Status counts
          const status = submission.status?.toLowerCase() || 'pending';
          counts.statuses[status] = (counts.statuses[status] || 0) + 1;

          // Utility category counts
          const categoryMap = {
            'Water': 'water',
            'Electricity': 'electricity',
            'Gas': 'gas', 
            'Sanitation': 'sanitation',
            'Government Documents': 'documents',
            'Other Facilities': 'facilities'
          };
          const category = categoryMap[submission.category] || 'facilities';
          counts.utilityCategories[category] = (counts.utilityCategories[category] || 0) + 1;
        });

        setDynamicCounts(counts);
      } catch (error) {
        console.error('Error fetching submissions for filter counts:', error);
        setError(error.message);
        
        // Set default counts on error
        setDynamicCounts({
          municipalities: {},
          departments: {},
          statuses: {},
          utilityCategories: {}
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchSubmissionsAndCalculateCounts();
  }, [getToken]);

  // Dynamic municipality options based on actual data
  const municipalityOptions = [
    { value: '', label: 'All Municipalities' },
    ...Object.entries(dynamicCounts.municipalities)
      .filter(([municipality, count]) => municipality !== 'Unknown' && count > 0)
      .map(([municipality, count]) => ({
        value: municipality.toLowerCase().replace(/\s+/g, '-').replace('municipality', '').replace('municipal-corporation', ''),
        label: `${municipality} (${count})`
      }))
      .sort((a, b) => a.label.localeCompare(b.label))
  ];

  const departmentOptions = [
    { value: '', label: 'All Departments' },
    { value: 'water', label: `Water Supply Department ${dynamicCounts.departments['water'] ? `(${dynamicCounts.departments['water']})` : ''}` },
    { value: 'electricity', label: `Electricity Board ${dynamicCounts.departments['electricity'] ? `(${dynamicCounts.departments['electricity']})` : ''}` },
    { value: 'sanitation', label: `Sanitation Department ${dynamicCounts.departments['sanitation'] ? `(${dynamicCounts.departments['sanitation']})` : ''}` },
    { value: 'documents', label: `Document Services ${dynamicCounts.departments['documents'] ? `(${dynamicCounts.departments['documents']})` : ''}` },
    { value: 'gas', label: `Gas Distribution ${dynamicCounts.departments['gas'] ? `(${dynamicCounts.departments['gas']})` : ''}` },
    { value: 'facilities', label: `Public Facilities ${dynamicCounts.departments['facilities'] ? `(${dynamicCounts.departments['facilities']})` : ''}` }
  ];

  const statusOptions = [
    { value: '', label: 'All Status' },
    { value: 'pending', label: `Pending Review ${dynamicCounts.statuses['pending'] ? `(${dynamicCounts.statuses['pending']})` : ''}` },
    { value: 'in-progress', label: `In Progress ${dynamicCounts.statuses['in-progress'] ? `(${dynamicCounts.statuses['in-progress']})` : ''}` },
    { value: 'approved', label: `Approved ${dynamicCounts.statuses['approved'] ? `(${dynamicCounts.statuses['approved']})` : ''}` },
    { value: 'rejected', label: `Rejected ${dynamicCounts.statuses['rejected'] ? `(${dynamicCounts.statuses['rejected']})` : ''}` },
    { value: 'on-hold', label: `On Hold ${dynamicCounts.statuses['on-hold'] ? `(${dynamicCounts.statuses['on-hold']})` : ''}` }
  ];

  const dateRangeOptions = [
    { value: '', label: 'All Time' },
    { value: 'today', label: 'Today' },
    { value: 'week', label: 'This Week' },
    { value: 'month', label: 'This Month' },
    { value: 'quarter', label: 'This Quarter' }
  ];

  const utilityCategories = [
    { id: 'water', label: 'Water Supply', count: dynamicCounts.utilityCategories['water'] || 0, icon: 'Droplets' },
    { id: 'electricity', label: 'Electricity', count: dynamicCounts.utilityCategories['electricity'] || 0, icon: 'Zap' },
    { id: 'gas', label: 'Gas Connection', count: dynamicCounts.utilityCategories['gas'] || 0, icon: 'Flame' },
    { id: 'sanitation', label: 'Sanitation', count: dynamicCounts.utilityCategories['sanitation'] || 0, icon: 'Trash2' },
    { id: 'documents', label: 'Government Documents', count: dynamicCounts.utilityCategories['documents'] || 0, icon: 'FileText' },
    { id: 'facilities', label: 'Other Facilities', count: dynamicCounts.utilityCategories['facilities'] || 0, icon: 'Building' }
  ];

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFiltersChange?.(newFilters);
  };

  const handleUtilityCategoryToggle = (categoryId) => {
    const updatedCategories = filters?.utilityCategories?.includes(categoryId)
      ? filters?.utilityCategories?.filter(id => id !== categoryId)
      : [...filters?.utilityCategories, categoryId];
    
    handleFilterChange('utilityCategories', updatedCategories);
  };

  const handleResetFilters = () => {
    const resetFilters = {
      municipality: '',
      department: '',
      status: '',
      dateRange: '',
      utilityCategories: [],
      searchQuery: ''
    };
    setFilters(resetFilters);
    onFiltersChange?.(resetFilters);
  };

  const getActiveFiltersCount = () => {
    return Object.entries(filters)?.reduce((count, [key, value]) => {
      if (key === 'utilityCategories') return count + value?.length;
      return count + (value ? 1 : 0);
    }, 0);
  };

  return (
    <div className={`bg-card border-r border-border transition-all duration-300 ${
      isCollapsed ? 'w-16' : 'w-80'
    } h-full flex flex-col`}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        {!isCollapsed && (
          <div className="flex items-center space-x-2">
            <Icon name="Filter" size={20} className="text-primary" />
            <h2 className="font-semibold text-foreground">Filters</h2>
            {getActiveFiltersCount() > 0 && (
              <span className="bg-primary text-primary-foreground text-xs px-2 py-1 rounded-full">
                {getActiveFiltersCount()}
              </span>
            )}
          </div>
        )}
        <button
          onClick={onToggle}
          className="p-2 rounded-lg hover:bg-muted transition-colors"
        >
          <Icon name={isCollapsed ? "ChevronRight" : "ChevronLeft"} size={16} />
        </button>
      </div>
      
      {!isCollapsed && (
        <>
          {isLoading && (
            <div className="p-4 text-center">
              <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full mx-auto"></div>
              <p className="text-sm text-muted-foreground mt-2">Loading filter data...</p>
            </div>
          )}
          
          {error && !isLoading && (
            <div className="p-4 text-center">
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <Icon name="AlertTriangle" size={20} className="text-red-600 mx-auto mb-2" />
                <p className="text-sm text-red-800 mb-2">Failed to load filter data</p>
                <p className="text-xs text-red-600">{error}</p>
                <button
                  onClick={() => window.location.reload()}
                  className="mt-2 text-xs bg-red-100 hover:bg-red-200 text-red-800 px-2 py-1 rounded"
                >
                  Retry
                </button>
              </div>
            </div>
          )}
          
          {!isLoading && !error && (
            <>
              {/* Search */}
              <div className="p-4 border-b border-border">
                <Input
                  type="search"
                  placeholder="Search requests..."
                  value={filters?.searchQuery}
                  onChange={(e) => handleFilterChange('searchQuery', e?.target?.value)}
                />
              </div>

              {/* Filter Content */}
              <div className="flex-1 overflow-y-auto p-4 space-y-6">
                {/* Municipality Filter */}
                <div>
                  <Select
                    label="Municipality"
                    options={municipalityOptions}
                    value={filters?.municipality}
                    onChange={(value) => handleFilterChange('municipality', value)}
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

                {/* Status Filter */}
                <div>
                  <Select
                    label="Status"
                    options={statusOptions}
                    value={filters?.status}
                    onChange={(value) => handleFilterChange('status', value)}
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

                {/* Utility Categories */}
                <div>
                  <h3 className="text-sm font-medium text-foreground mb-3">Utility Categories</h3>
                  <div className="space-y-3">
                    {utilityCategories?.map((category) => (
                      <div key={category?.id} className="flex items-center justify-between">
                        <Checkbox
                          label={
                            <div className="flex items-center space-x-2">
                              <Icon name={category?.icon} size={16} className="text-muted-foreground" />
                              <span className="text-sm">{category?.label}</span>
                            </div>
                          }
                          checked={filters?.utilityCategories?.includes(category?.id)}
                          onChange={() => handleUtilityCategoryToggle(category?.id)}
                        />
                        <span className="bg-muted text-muted-foreground text-xs px-2 py-1 rounded-full">
                          {category?.count}
                        </span>
                      </div>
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
            </>
          )}
        </>
      )}

      {/* Collapsed State */}
      {isCollapsed && (
        <div className="flex flex-col items-center py-4 space-y-4">
          <button
            onClick={onToggle}
            className="p-2 rounded-lg hover:bg-muted transition-colors"
            title="Expand Filters"
          >
            <Icon name="Filter" size={20} className="text-primary" />
          </button>
          {getActiveFiltersCount() > 0 && (
            <div className="w-2 h-2 bg-primary rounded-full"></div>
          )}
        </div>
      )}
    </div>
  );
};

export default FilterSidebar;