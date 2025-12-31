import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import RequestHeader from './components/RequestHeader';
import RequestOverview from './components/RequestOverview';
import DocumentViewer from './components/DocumentViewer';
import ChatHistory from './components/ChatHistory';
import ApprovalActions from './components/ApprovalActions';

const RequestDetailApprovalModal = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const requestId = searchParams?.get('id');
  
  const [activeTab, setActiveTab] = useState('overview');
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);

  // Mock request data
  const mockRequest = {
    id: requestId || "REQ-2024-001234",
    citizenName: "Rajesh Kumar Sharma",
    citizenPhone: "+91 98765 43210",
    citizenEmail: "rajesh.sharma@email.com",
    category: "Water",
    requestType: "New Connection Request",
    department: "Municipal Water Department",
    status: "pending",
    priority: "high",
    submittedAt: "2024-08-25T10:30:00Z",
    assignedTo: "Priya Patel",
    description: `I am requesting a new water connection for my residential property. The property is newly constructed and requires a fresh water connection for domestic use.\n\nProperty details:\n- Plot size: 30x40 feet\n- Construction type: Independent house\n- Family size: 4 members\n- Expected daily usage: 500-700 liters\n\nI have attached all required documents including property papers, construction completion certificate, and identity proofs. Please process this request at the earliest as we are planning to move in next month.`,
    location: {
      street: "123, Shanti Nagar",
      area: "Sector 15",
      city: "Gurgaon",
      state: "Haryana",
      pincode: "122001"
    },
    expectedResolution: "15-20 working days",
    specialRequirements: "Urgent processing required as family is moving in next month",
    timeline: [
      {
        action: "Request submitted",
        timestamp: "2024-08-25T10:30:00Z",
        note: "Initial submission with all documents"
      },
      {
        action: "Assigned to official",
        timestamp: "2024-08-25T14:15:00Z",
        note: "Assigned to Priya Patel for review"
      },
      {
        action: "Under review",
        timestamp: "2024-08-26T09:00:00Z",
        note: "Documents verification in progress"
      }
    ],
    documents: [
      {
        name: "Property_Registration_Certificate.pdf",
        type: "pdf",
        size: "2.4 MB",
        url: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&h=600&fit=crop"
      },
      {
        name: "Construction_Completion_Certificate.jpg",
        type: "image",
        size: "1.8 MB",
        url: "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=800&h=600&fit=crop"
      },
      {
        name: "Aadhar_Card_Copy.jpg",
        type: "image",
        size: "956 KB",
        url: "https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=800&h=600&fit=crop"
      },
      {
        name: "Property_Tax_Receipt.pdf",
        type: "pdf",
        size: "1.2 MB",
        url: "https://images.unsplash.com/photo-1554224154-26032fced8bd?w=800&h=600&fit=crop"
      }
    ],
    chatHistory: [
      {
        sender: "citizen",
        content: "Hello, I need help with getting a new water connection for my house.",
        timestamp: "2024-08-25T10:15:00Z"
      },
      {
        sender: "ai",
        content: "Hello! I'd be happy to help you with your water connection request. To get started, I'll need some information about your property and requirements.\n\nCould you please tell me:\n1. Is this for a residential or commercial property?\n2. What's the location of your property?\n3. Do you have all the required documents ready?",
        timestamp: "2024-08-25T10:15:30Z",
        metadata: {
          intent: "water_connection_inquiry",
          confidence: 0.95
        }
      },
      {
        sender: "citizen",
        content: "It's for my residential property in Shanti Nagar, Sector 15, Gurgaon. I have all the documents - property papers, construction certificate, Aadhar card, and property tax receipt.",
        timestamp: "2024-08-25T10:16:45Z"
      },
      {
        sender: "ai",
        content: "Perfect! You have all the necessary documents. For a residential water connection in Gurgaon, you'll need to submit:\n\n✓ Property registration certificate\n✓ Construction completion certificate  \n✓ Identity proof (Aadhar card)\n✓ Property tax receipt\n\nSince you have everything ready, I can help you submit the application. The typical processing time is 15-20 working days.\n\nWould you like me to proceed with creating your application?",
        timestamp: "2024-08-25T10:17:15Z",
        metadata: {
          intent: "document_verification",
          confidence: 0.92
        }
      },
      {
        sender: "citizen",
        content: "Yes, please proceed. This is urgent as my family is planning to move in next month.",
        timestamp: "2024-08-25T10:18:00Z"
      },
      {
        sender: "ai",
        content: "I understand the urgency. I'll mark this as a high-priority request. Let me collect some additional details:\n\n1. What's your expected daily water usage?\n2. How many family members will be residing?\n3. Plot size of your property?\n\nThis information will help determine the appropriate connection type and capacity.",
        timestamp: "2024-08-25T10:18:30Z",
        metadata: {
          intent: "detailed_requirements",
          confidence: 0.89
        }
      },
      {
        sender: "citizen",
        content: "We are a family of 4 members. The plot size is 30x40 feet. I estimate we'll need around 500-700 liters per day for domestic use including cooking, cleaning, and bathing.",
        timestamp: "2024-08-25T10:20:15Z"
      },
      {
        sender: "ai",
        content: "Thank you for the details. Based on your requirements:\n\n• Family size: 4 members\n• Plot size: 30x40 feet (1200 sq ft)\n• Daily usage: 500-700 liters\n• Property type: Independent residential house\n\nI recommend a standard domestic connection with 15mm diameter pipe. This will be sufficient for your needs.\n\nNow, please upload your documents and I'll submit your application to the Municipal Water Department for review.",
        timestamp: "2024-08-25T10:21:00Z",
        metadata: {
          intent: "connection_recommendation",
          confidence: 0.94
        }
      },
      {
        sender: "citizen",
        content: "Perfect! I'm uploading all the documents now. Please ensure this gets processed quickly.",
        timestamp: "2024-08-25T10:25:30Z",
        attachments: [
          { name: "Property_Registration_Certificate.pdf" },
          { name: "Construction_Completion_Certificate.jpg" },
          { name: "Aadhar_Card_Copy.jpg" },
          { name: "Property_Tax_Receipt.pdf" }
        ]
      },
      {
        sender: "ai",
        content: "Excellent! I've received all your documents:\n\n✓ Property Registration Certificate\n✓ Construction Completion Certificate\n✓ Aadhar Card Copy\n✓ Property Tax Receipt\n\nYour application has been successfully submitted with Request ID: REQ-2024-001234\n\nKey details:\n• Priority: HIGH (due to urgency)\n• Expected processing: 15-20 working days\n• Department: Municipal Water Department\n• Assigned to: Priya Patel\n\nYou'll receive SMS and email updates on your application status. You can also track your request anytime using the Request ID.\n\nIs there anything else I can help you with?",
        timestamp: "2024-08-25T10:28:45Z",
        metadata: {
          intent: "application_confirmation",
          confidence: 0.98
        }
      },
      {
        sender: "citizen",
        content: "Thank you so much! This was very helpful. I\'ll wait for the updates.",
        timestamp: "2024-08-25T10:29:30Z"
      }
    ]
  };

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => {
      setRequest(mockRequest);
      setLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, [requestId]);

  const handleClose = () => {
    navigate('/approver-dashboard');
  };

  const handleApprove = async (requestId, comment) => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    console.log('Approved request:', requestId, 'with comment:', comment);
    // In real app, this would update the request status
  };

  const handleReject = async (requestId, comment) => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    console.log('Rejected request:', requestId, 'with comment:', comment);
    // In real app, this would update the request status
  };

  const handleRequestInfo = async (requestId, comment) => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    console.log('Requested info for:', requestId, 'with comment:', comment);
    // In real app, this would send notification to citizen
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: 'FileText' },
    { id: 'documents', label: 'Documents', icon: 'Paperclip' },
    { id: 'chat', label: 'Chat History', icon: 'MessageCircle' }
  ];

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
        <div className="bg-card border border-border rounded-lg p-8 shadow-lg">
          <div className="flex items-center space-x-3">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
            <span className="text-foreground">Loading request details...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!request) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
        <div className="bg-card border border-border rounded-lg p-8 shadow-lg max-w-md">
          <div className="text-center">
            <h3 className="text-lg font-semibold text-foreground mb-2">Request Not Found</h3>
            <p className="text-muted-foreground mb-4">The requested item could not be found.</p>
            <button
              onClick={handleClose}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-background border border-border rounded-lg shadow-xl w-full max-w-6xl h-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <RequestHeader request={request} onClose={handleClose} />

        {/* Tab Navigation */}
        <div className="flex border-b border-border bg-card">
          {tabs?.map((tab) => (
            <button
              key={tab?.id}
              onClick={() => setActiveTab(tab?.id)}
              className={`flex items-center space-x-2 px-6 py-3 text-sm font-medium transition-colors ${
                activeTab === tab?.id
                  ? 'border-b-2 border-primary text-primary bg-primary/5' :'text-muted-foreground hover:text-foreground hover:bg-muted/50'
              }`}
            >
              <span className={`w-4 h-4 ${activeTab === tab?.id ? 'text-primary' : 'text-muted-foreground'}`}>
                {tab?.icon === 'FileText' && '📄'}
                {tab?.icon === 'Paperclip' && '📎'}
                {tab?.icon === 'MessageCircle' && '💬'}
              </span>
              <span>{tab?.label}</span>
              {tab?.id === 'documents' && request?.documents && (
                <span className="bg-muted text-muted-foreground text-xs px-2 py-0.5 rounded-full">
                  {request?.documents?.length}
                </span>
              )}
              {tab?.id === 'chat' && request?.chatHistory && (
                <span className="bg-muted text-muted-foreground text-xs px-2 py-0.5 rounded-full">
                  {request?.chatHistory?.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-hidden">
          {activeTab === 'overview' && <RequestOverview request={request} />}
          {activeTab === 'documents' && <DocumentViewer documents={request?.documents} />}
          {activeTab === 'chat' && <ChatHistory chatHistory={request?.chatHistory} />}
        </div>

        {/* Actions */}
        <ApprovalActions
          request={request}
          onApprove={handleApprove}
          onReject={handleReject}
          onRequestInfo={handleRequestInfo}
          onClose={handleClose}
        />
      </div>
    </div>
  );
};

export default RequestDetailApprovalModal;