import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import RoleBasedHeader from '../../components/ui/RoleBasedHeader';
import Button from '../../components/ui/Button';
import Icon from '../../components/AppIcon';
import CitizenProgressNav from '../../components/ui/CitizenProgressNav';

const DocumentUploadReview = () => {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Comprehensive document requirements for all services
  const documentRequirements = {
    'File Complaint': {
      'Electricity': {
        title: 'Electricity Complaint',
        description: 'Report issues with power supply, billing, or electrical infrastructure',
        documents: [
          {
            name: 'Issue Photos/Videos',
            icon: 'Camera',
            required: true,
            description: 'Clear photos/videos showing the electrical issue',
            formats: 'JPG, PNG, MP4, MOV',
            maxSize: '10MB per file',
            tips: 'Capture multiple angles, ensure good lighting'
          },
          {
            name: 'Previous Bills',
            icon: 'Receipt',
            required: false,
            description: 'Last 3 months electricity bills (if billing related)',
            formats: 'PDF, JPG, PNG',
            maxSize: '5MB per file',
            tips: 'Required only for billing disputes'
          },
          {
            name: 'Account/Consumer Number Document',
            icon: 'FileText',
            required: false,
            description: 'Document showing your electricity account number',
            formats: 'PDF, JPG, PNG',
            maxSize: '5MB',
            tips: 'Can be found on your electricity bill header'
          }
        ],
        examples: [
          'Power outage in your area',
          'Billing discrepancies or overcharging',
          'Damaged electrical poles or wires',
          'Voltage fluctuation issues'
        ]
      },
      'Water': {
        title: 'Water Supply Complaint',
        description: 'Report water supply issues, leakages, or quality problems',
        documents: [
          {
            name: 'Issue Photos/Videos',
            icon: 'Camera',
            required: true,
            description: 'Visual evidence of water-related issues',
            formats: 'JPG, PNG, MP4, MOV',
            maxSize: '10MB per file',
            tips: 'Show water leakage, contamination, or supply issues clearly'
          },
          {
            name: 'Water Quality Test Report',
            icon: 'FlaskConical',
            required: false,
            description: 'Laboratory test report (if water quality issue)',
            formats: 'PDF, JPG, PNG',
            maxSize: '5MB',
            tips: 'Required for contamination complaints'
          },
          {
            name: 'Water Meter Reading',
            icon: 'Gauge',
            required: false,
            description: 'Current water meter reading photo',
            formats: 'JPG, PNG',
            maxSize: '3MB',
            tips: 'For billing or consumption related issues'
          }
        ],
        examples: [
          'No water supply or low pressure',
          'Water contamination or bad taste',
          'Pipe bursts or leakages',
          'Incorrect water billing'
        ]
      },
      'Gas': {
        title: 'Gas Connection Complaint',
        description: 'Report gas supply issues, leakages, or safety concerns',
        documents: [
          {
            name: 'Issue Photos/Videos',
            icon: 'Camera',
            required: true,
            description: 'Photos showing gas-related problems',
            formats: 'JPG, PNG, MP4, MOV',
            maxSize: '10MB per file',
            tips: 'DO NOT photograph active gas leaks - call emergency first'
          },
          {
            name: 'Gas Safety Certificate',
            icon: 'Shield',
            required: false,
            description: 'Previous safety inspection certificate',
            formats: 'PDF, JPG, PNG',
            maxSize: '5MB',
            tips: 'If available from previous inspections'
          },
          {
            name: 'Gas Bill/Receipt',
            icon: 'Receipt',
            required: false,
            description: 'Recent gas bills or cylinder booking receipts',
            formats: 'PDF, JPG, PNG',
            maxSize: '5MB',
            tips: 'For billing or supply frequency issues'
          }
        ],
        examples: [
          'Gas leakage detection',
          'Irregular gas supply',
          'Faulty gas equipment',
          'Gas billing issues'
        ]
      },
      'Sanitation': {
        title: 'Sanitation & Cleanliness Complaint',
        description: 'Report waste management, drainage, or cleanliness issues',
        documents: [
          {
            name: 'Issue Photos/Videos',
            icon: 'Camera',
            required: true,
            description: 'Clear images of sanitation problems',
            formats: 'JPG, PNG, MP4, MOV',
            maxSize: '10MB per file',
            tips: 'Show garbage accumulation, blocked drains, or unhygienic conditions'
          },
          {
            name: 'Location Map/GPS',
            icon: 'MapPin',
            required: false,
            description: 'Exact location details or map screenshot',
            formats: 'JPG, PNG, PDF',
            maxSize: '3MB',
            tips: 'Help authorities locate the issue quickly'
          }
        ],
        examples: [
          'Overflowing garbage bins',
          'Blocked storm drains',
          'Unhygienic public toilets',
          'Illegal dumping of waste'
        ]
      },
      'Government Documents': {
        title: 'Document Services Complaint',
        description: 'Issues with government document processing or services',
        documents: [
          {
            name: 'Issue Documentation',
            icon: 'FileX',
            required: true,
            description: 'Screenshots or photos of the document issue',
            formats: 'JPG, PNG, PDF',
            maxSize: '5MB per file',
            tips: 'Show error messages, wrong information, or processing delays'
          },
          {
            name: 'Supporting Documents',
            icon: 'Files',
            required: false,
            description: 'Any relevant documents related to your application',
            formats: 'PDF, JPG, PNG',
            maxSize: '10MB total',
            tips: 'Original application forms, receipts, correspondence'
          }
        ],
        examples: [
          'Delayed document processing',
          'Errors in issued documents',
          'Rejected applications without reason',
          'Poor service at government offices'
        ]
      },
      'Other Facilities': {
        title: 'Public Facilities Complaint',
        description: 'Issues with roads, parks, streetlights, and other public amenities',
        documents: [
          {
            name: 'Issue Photos/Videos',
            icon: 'Camera',
            required: true,
            description: 'Visual evidence of facility problems',
            formats: 'JPG, PNG, MP4, MOV',
            maxSize: '10MB per file',
            tips: 'Capture the problem clearly with surrounding context'
          },
          {
            name: 'Location Details',
            icon: 'MapPin',
            required: true,
            description: 'Exact location with landmarks',
            formats: 'JPG, PNG, PDF',
            maxSize: '3MB',
            tips: 'Include street names, nearby landmarks for easy identification'
          }
        ],
        examples: [
          'Potholes or damaged roads',
          'Non-functional streetlights',
          'Damaged park equipment',
          'Broken public benches or facilities'
        ]
      }
    },
    'Service Request': {
      'Electricity': {
        title: 'New Electricity Connection',
        description: 'Apply for new electricity connection or meter installation',
        documents: [
          {
            name: 'Aadhaar Card',
            icon: 'CreditCard',
            required: true,
            description: 'Government issued identity proof',
            formats: 'PDF, JPG, PNG',
            maxSize: '2MB',
            tips: 'Ensure all details are clearly visible'
          },
          {
            name: 'Passport Size Photo',
            icon: 'User',
            required: true,
            description: 'Recent passport size photograph',
            formats: 'JPG, PNG',
            maxSize: '1MB',
            tips: 'White background, clear face visibility'
          },
          {
            name: 'Address Proof',
            icon: 'MapPin',
            required: true,
            description: 'Utility bill, rent agreement, or property tax receipt',
            formats: 'PDF, JPG, PNG',
            maxSize: '5MB',
            tips: 'Document should be within 3 months old'
          },
          {
            name: 'Property Documents',
            icon: 'Home',
            required: true,
            description: 'Sale deed, lease agreement, or ownership proof',
            formats: 'PDF, JPG, PNG',
            maxSize: '10MB',
            tips: 'Original property ownership or rental agreement'
          },
          {
            name: 'Building Plan Approval',
            icon: 'Building',
            required: false,
            description: 'Approved building plan from municipal authority',
            formats: 'PDF, JPG, PNG',
            maxSize: '10MB',
            tips: 'Required for new constructions'
          }
        ],
        processSteps: [
          'Submit application with required documents',
          'Site inspection by electricity board',
          'Technical feasibility assessment',
          'Payment of connection charges',
          'Meter installation and connection'
        ]
      },
      'Water': {
        title: 'Water Connection Application',
        description: 'Apply for new water connection or pipeline installation',
        documents: [
          {
            name: 'Aadhaar Card',
            icon: 'CreditCard',
            required: true,
            description: 'Government issued identity proof',
            formats: 'PDF, JPG, PNG',
            maxSize: '2MB',
            tips: 'Original and clear copy required'
          },
          {
            name: 'Address Proof',
            icon: 'MapPin',
            required: true,
            description: 'Residential address verification document',
            formats: 'PDF, JPG, PNG',
            maxSize: '5MB',
            tips: 'Utility bill or property tax receipt'
          },
          {
            name: 'Property Documents',
            icon: 'Home',
            required: true,
            description: 'Property ownership or lease documents',
            formats: 'PDF, JPG, PNG',
            maxSize: '10MB',
            tips: 'Sale deed or registered rental agreement'
          },
          {
            name: 'Panchayat/Municipal Permission',
            icon: 'Building2',
            required: true,
            description: 'No objection certificate from local authority',
            formats: 'PDF, JPG, PNG',
            maxSize: '5MB',
            tips: 'Obtain from your local panchayat/municipal office'
          },
          {
            name: 'Site Plan',
            icon: 'Map',
            required: false,
            description: 'Property layout showing water connection point',
            formats: 'PDF, JPG, PNG',
            maxSize: '5MB',
            tips: 'Hand-drawn sketch is acceptable'
          }
        ],
        processSteps: [
          'Application submission with documents',
          'Document verification',
          'Site survey and technical assessment',
          'Connection estimate and payment',
          'Pipeline installation and meter setup'
        ]
      },
      'Gas': {
        title: 'Gas Connection Registration',
        description: 'Apply for new LPG or PNG gas connection',
        documents: [
          {
            name: 'Aadhaar Card',
            icon: 'CreditCard',
            required: true,
            description: 'Government issued identity proof',
            formats: 'PDF, JPG, PNG',
            maxSize: '2MB',
            tips: 'Link Aadhaar with gas subsidy'
          },
          {
            name: 'Passport Size Photo',
            icon: 'User',
            required: true,
            description: 'Recent photograph of applicant',
            formats: 'JPG, PNG',
            maxSize: '1MB',
            tips: 'Same photo for all family members if applicable'
          },
          {
            name: 'Address Proof',
            icon: 'MapPin',
            required: true,
            description: 'Residential address verification',
            formats: 'PDF, JPG, PNG',
            maxSize: '5MB',
            tips: 'Bank statement or utility bill'
          },
          {
            name: 'Property Documents',
            icon: 'Home',
            required: true,
            description: 'Property ownership or rental proof',
            formats: 'PDF, JPG, PNG',
            maxSize: '10MB',
            tips: 'Required for gas safety assessment'
          },
          {
            name: 'Gas Safety Certificate',
            icon: 'Shield',
            required: true,
            description: 'Safety clearance from certified inspector',
            formats: 'PDF, JPG, PNG',
            maxSize: '5MB',
            tips: 'Mandatory for PNG connections'
          },
          {
            name: 'Bank Account Details',
            icon: 'Landmark',
            required: false,
            description: 'Bank passbook or cancelled cheque',
            formats: 'PDF, JPG, PNG',
            maxSize: '3MB',
            tips: 'For subsidy transfers and payments'
          }
        ],
        processSteps: [
          'Application with complete documentation',
          'Address and identity verification',
          'Safety inspection of premises',
          'Gas pipeline installation (PNG)',
          'Connection activation and first delivery'
        ]
      },
      'Sanitation': {
        title: 'Sanitation Service Request',
        description: 'Request for waste management, sewage, or sanitation services',
        documents: [
          {
            name: 'Aadhaar Card',
            icon: 'CreditCard',
            required: true,
            description: 'Government issued identity proof',
            formats: 'PDF, JPG, PNG',
            maxSize: '2MB',
            tips: 'For service registration and billing'
          },
          {
            name: 'Address Proof',
            icon: 'MapPin',
            required: true,
            description: 'Residential/commercial address proof',
            formats: 'PDF, JPG, PNG',
            maxSize: '5MB',
            tips: 'Municipal tax receipt preferred'
          },
          {
            name: 'Property Documents',
            icon: 'Home',
            required: true,
            description: 'Property ownership or lease agreement',
            formats: 'PDF, JPG, PNG',
            maxSize: '10MB',
            tips: 'Required for permanent service connections'
          },
          {
            name: 'Site Photo',
            icon: 'Camera',
            required: true,
            description: 'Current photos of the area requiring service',
            formats: 'JPG, PNG',
            maxSize: '5MB per photo',
            tips: 'Show access points and current sanitation status'
          },
          {
            name: 'Municipal Permission',
            icon: 'Building2',
            required: false,
            description: 'Approval from municipal corporation',
            formats: 'PDF, JPG, PNG',
            maxSize: '5MB',
            tips: 'Required for commercial establishments'
          }
        ],
        processSteps: [
          'Service request with location details',
          'Site assessment by sanitation department',
          'Service plan and cost estimation',
          'Agreement signing and payment',
          'Service implementation and regular maintenance'
        ]
      },
      'Government Documents': {
        title: 'Government Document Services',
        description: 'Apply for certificates, licenses, and official documents',
        documents: [
          {
            name: 'Aadhaar Card',
            icon: 'CreditCard',
            required: true,
            description: 'Primary identity proof for all services',
            formats: 'PDF, JPG, PNG',
            maxSize: '2MB',
            tips: 'Required for all government document services'
          },
          {
            name: 'Address Proof',
            icon: 'MapPin',
            required: true,
            description: 'Current residential address verification',
            formats: 'PDF, JPG, PNG',
            maxSize: '5MB',
            tips: 'Voter ID, passport, or utility bill'
          },
          {
            name: 'Supporting Documents',
            icon: 'Files',
            required: true,
            description: 'Documents specific to the certificate being applied',
            formats: 'PDF, JPG, PNG',
            maxSize: '10MB total',
            tips: 'Varies by document type - check specific requirements'
          },
          {
            name: 'Income Certificate',
            icon: 'Receipt',
            required: false,
            description: 'Income proof for certain certificate types',
            formats: 'PDF, JPG, PNG',
            maxSize: '5MB',
            tips: 'Required for EWS, income certificates'
          },
          {
            name: 'Educational Certificates',
            icon: 'GraduationCap',
            required: false,
            description: 'Academic qualifications if applicable',
            formats: 'PDF, JPG, PNG',
            maxSize: '10MB',
            tips: 'For professional license applications'
          }
        ],
        processSteps: [
          'Online application submission',
          'Document verification',
          'Field verification (if required)',
          'Document processing and approval',
          'Certificate issuance and delivery'
        ]
      },
      'Other Facilities': {
        title: 'Public Facility Services',
        description: 'Request for public amenities, infrastructure, or community services',
        documents: [
          {
            name: 'Aadhaar Card',
            icon: 'CreditCard',
            required: true,
            description: 'Identity proof for service request',
            formats: 'PDF, JPG, PNG',
            maxSize: '2MB',
            tips: 'Primary identification document'
          },
          {
            name: 'Address Proof',
            icon: 'MapPin',
            required: true,
            description: 'Local area residence proof',
            formats: 'PDF, JPG, PNG',
            maxSize: '5MB',
            tips: 'Must be from the area where service is requested'
          },
          {
            name: 'Community Support Letter',
            icon: 'Users',
            required: false,
            description: 'Letter from local community or residents association',
            formats: 'PDF, JPG, PNG',
            maxSize: '5MB',
            tips: 'Shows community need and support'
          },
          {
            name: 'Site Requirements Document',
            icon: 'FileText',
            required: true,
            description: 'Detailed description of facility requirements',
            formats: 'PDF, JPG, PNG, DOC',
            maxSize: '10MB',
            tips: 'Include specifications, expected usage, and benefits'
          },
          {
            name: 'Location Photos',
            icon: 'Camera',
            required: true,
            description: 'Current photos of the proposed site',
            formats: 'JPG, PNG',
            maxSize: '5MB per photo',
            tips: 'Show current condition and accessibility'
          }
        ],
        processSteps: [
          'Community need assessment',
          'Site feasibility study',
          'Budget approval and allocation',
          'Contractor selection and work assignment',
          'Construction/installation and handover'
        ]
      }
    }
  };

  // Filter and search functionality
  const getFilteredCategories = () => {
    const allCategories = Object.keys(documentRequirements).reduce((acc, type) => {
      Object.keys(documentRequirements[type]).forEach(category => {
        if (!acc.find(cat => cat.name === category)) {
          acc.push({
            name: category,
            types: [type],
            icon: getCategoryIcon(category)
          });
        } else {
          const existing = acc.find(cat => cat.name === category);
          if (!existing.types.includes(type)) {
            existing.types.push(type);
          }
        }
      });
      return acc;
    }, []);

    return allCategories.filter(cat => {
      const matchesCategory = selectedCategory === 'all' || cat.name === selectedCategory;
      const matchesType = selectedType === 'all' || cat.types.includes(selectedType);
      const matchesSearch = !searchQuery || 
        cat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cat.types.some(type => type.toLowerCase().includes(searchQuery.toLowerCase()));
      
      return matchesCategory && matchesType && matchesSearch;
    });
  };

  const getCategoryIcon = (category) => {
    const iconMap = {
      'Electricity': 'Zap',
      'Water': 'Droplets',
      'Gas': 'Flame',
      'Sanitation': 'Trash2',
      'Government Documents': 'FileText',
      'Other Facilities': 'Building'
    };
    return iconMap[category] || 'FileText';
  };

  const getTypeColor = (type) => {
    return type === 'File Complaint' 
      ? 'bg-orange-100 text-orange-800 border-orange-200' 
      : 'bg-blue-100 text-blue-800 border-blue-200';
  };

  return (
    <div className="min-h-screen bg-background">
      <RoleBasedHeader
        userRole="citizen"
        userName="Citizen"
        onToggleSidebar={() => {}}
      />

      <div className="pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Progress Navigation */}
          <div className="mb-8">
            <CitizenProgressNav 
              currentStep={2} 
              onStepClick={(step) => {
                if (step.path) navigate(step.path);
              }}
            />
          </div>

          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Document Requirements Guide
            </h1>
            <p className="text-lg text-muted-foreground">
              Complete reference for all documents needed for complaints and service requests
            </p>
          </div>

          {/* Search and Filters */}
          <div className="mb-8 bg-card border border-border rounded-lg p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Search
                </label>
                <div className="relative">
                  <Icon name="Search" size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Search services..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Request Type
                </label>
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                >
                  <option value="all">All Types</option>
                  <option value="File Complaint">File Complaint</option>
                  <option value="Service Request">Service Request</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Service Category
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                >
                  <option value="all">All Categories</option>
                  <option value="Electricity">Electricity</option>
                  <option value="Water">Water</option>
                  <option value="Gas">Gas</option>
                  <option value="Sanitation">Sanitation</option>
                  <option value="Government Documents">Government Documents</option>
                  <option value="Other Facilities">Other Facilities</option>
                </select>
              </div>
              
              <div className="flex items-end">
                <Button
                  onClick={() => {
                    setSelectedCategory('all');
                    setSelectedType('all');
                    setSearchQuery('');
                  }}
                  variant="outline"
                  className="w-full"
                >
                  Clear Filters
                </Button>
              </div>
            </div>
          </div>

          {/* Document Requirements Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {getFilteredCategories().map((category) => (
              category.types.map((type) => {
                const service = documentRequirements[type][category.name];
                return (
                  <div key={`${type}-${category.name}`} className="bg-card border border-border rounded-lg overflow-hidden">
                    {/* Header */}
                    <div className="bg-muted p-6 border-b border-border">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-3">
                          <div className="p-2 bg-primary/10 rounded-lg">
                            <Icon name={category.icon} size={24} className="text-primary" />
                          </div>
                          <div>
                            <h3 className="text-xl font-semibold text-foreground">
                              {service.title}
                            </h3>
                            <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium border ${getTypeColor(type)}`}>
                              {type}
                            </span>
                          </div>
                        </div>
                      </div>
                      <p className="text-muted-foreground">{service.description}</p>
                    </div>

                    {/* Documents List */}
                    <div className="p-6">
                      <h4 className="text-lg font-semibold text-foreground mb-4">Required Documents</h4>
                      <div className="space-y-4">
                        {service.documents.map((doc, index) => (
                          <div key={index} className="border border-border rounded-lg p-4">
                            <div className="flex items-start space-x-3">
                              <div className="flex-shrink-0">
                                <div className={`p-2 rounded-lg ${doc.required ? 'bg-red-100' : 'bg-gray-100'}`}>
                                  <Icon name={doc.icon} size={20} className={doc.required ? 'text-red-600' : 'text-gray-600'} />
                                </div>
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center space-x-2 mb-1">
                                  <h5 className="font-medium text-foreground">{doc.name}</h5>
                                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                    doc.required 
                                      ? 'bg-red-100 text-red-800' 
                                      : 'bg-gray-100 text-gray-600'
                                  }`}>
                                    {doc.required ? 'Required' : 'Optional'}
                                  </span>
                                </div>
                                <p className="text-sm text-muted-foreground mb-2">{doc.description}</p>
                                <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                                  <div>
                                    <span className="font-medium">Formats: </span>
                                    {doc.formats}
                                  </div>
                                  <div>
                                    <span className="font-medium">Max Size: </span>
                                    {doc.maxSize}
                                  </div>
                                </div>
                                {doc.tips && (
                                  <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded text-xs text-blue-800">
                                    <Icon name="Lightbulb" size={14} className="inline mr-1" />
                                    <span className="font-medium">Tip: </span>
                                    {doc.tips}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Process Steps (for Service Requests) */}
                      {type === 'Service Request' && service.processSteps && (
                        <div className="mt-6">
                          <h4 className="text-lg font-semibold text-foreground mb-4">Process Steps</h4>
                          <div className="space-y-2">
                            {service.processSteps.map((step, index) => (
                              <div key={index} className="flex items-center space-x-3">
                                <div className="flex-shrink-0 w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs font-bold">
                                  {index + 1}
                                </div>
                                <span className="text-sm text-foreground">{step}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Examples (for Complaints) */}
                      {type === 'File Complaint' && service.examples && (
                        <div className="mt-6">
                          <h4 className="text-lg font-semibold text-foreground mb-4">Common Examples</h4>
                          <div className="grid grid-cols-1 gap-2">
                            {service.examples.map((example, index) => (
                              <div key={index} className="flex items-center space-x-2 text-sm text-muted-foreground">
                                <Icon name="CheckCircle" size={16} className="text-green-600 flex-shrink-0" />
                                <span>{example}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Footer */}
                    <div className="bg-muted/50 p-4 border-t border-border">
                      <Button
                        onClick={() => navigate('/ai-chatbot-interface')}
                        className="w-full"
                        variant="outline"
                      >
                        Start {type} for {category.name}
                      </Button>
                    </div>
                  </div>
                );
              })
            ))}
          </div>

          {/* Quick Actions */}
          <div className="mt-12 bg-gradient-to-r from-primary/10 to-blue-600/10 border border-primary/20 rounded-lg p-8">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-foreground mb-4">Ready to Get Started?</h2>
              <p className="text-muted-foreground mb-6">
                Use our AI assistant to guide you through the process step by step
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                  onClick={() => navigate('/ai-chatbot-interface')}
                  size="lg"
                  className="flex items-center space-x-2"
                >
                  <Icon name="MessageCircle" size={20} />
                  <span>Start with AI Assistant</span>
                </Button>
                <Button
                  onClick={() => navigate('/citizen-request-tracking')}
                  variant="outline"
                  size="lg"
                  className="flex items-center space-x-2"
                >
                  <Icon name="Search" size={20} />
                  <span>Track Existing Request</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DocumentUploadReview;