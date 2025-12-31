import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@clerk/clerk-react';
import { generateContextualResponse, chatWithHistory } from '../../services/geminiService';
import { createSubmission } from '../../api/submissionService';
import RoleBasedHeader from '../../components/ui/RoleBasedHeader';
import Button from '../../components/ui/Button';
import Icon from '../../components/AppIcon';
import ChatHistory from './components/ChatHistory';
import MessageInput from './components/MessageInput';
import RequestTypeSelector from './components/RequestTypeSelector';
import ServiceCategorySelector from './components/ServiceCategorySelector';
import LoadingIndicator from './components/LoadingIndicator';

const AIChatbotInterface = () => {
  const navigate = useNavigate();
  const { getToken, user } = useAuth(); // Get user info here at component level
  const chatContainerRef = useRef(null);

  // State Management
  const [currentStep, setCurrentStep] = useState('greeting');
  const [selectedRequestType, setSelectedRequestType] = useState('');
  const [selectedServiceCategory, setSelectedServiceCategory] = useState('');
  const [messages, setMessages] = useState([
    {
      id: `greeting-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type: 'ai',
      content:
        "Hello! I'm your AI assistant for government services. I'm here to help you with complaints and service requests. How can I assist you today?",
      timestamp: new Date(),
      isSystemMessage: true,
    },
  ]);
  const [chatHistory, setChatHistory] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [isRestoringChat, setIsRestoringChat] = useState(false);
  const [complaintData, setComplaintData] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadedDocuments, setUploadedDocuments] = useState({});
  const [isWaitingForResponse, setIsWaitingForResponse] = useState(false);

  // State to track which fields have been asked to avoid repetition
  const [askedFields, setAskedFields] = useState(new Set());

  // Load persisted state from localStorage
  useEffect(() => {
    const loadPersistedState = () => {
      try {
        const savedState = localStorage.getItem('aiChatbotState');
        if (savedState) {
          const parsedState = JSON.parse(savedState);
          
          // Convert string timestamps back to Date objects
          if (parsedState.messages) {
            parsedState.messages = parsedState.messages.map(msg => ({
              ...msg,
              timestamp: new Date(msg.timestamp)
            }));
          }
          
          setMessages(parsedState.messages || messages);
          setCurrentStep(parsedState.currentStep || 'greeting');
          setSelectedRequestType(parsedState.selectedRequestType || '');
          setSelectedServiceCategory(parsedState.selectedServiceCategory || '');
          setChatHistory(parsedState.chatHistory || []);
          
          // Show restoration indicator briefly if chat was restored
          setIsRestoringChat(true);
          setTimeout(() => setIsRestoringChat(false), 2000);
        }
      } catch (error) {
        console.error('Error loading persisted state:', error);
        // Clear corrupted state
        localStorage.removeItem('aiChatbotState');
      }
    };

    loadPersistedState();
  }, []);

  // Function to persist state to localStorage
  const persistState = (state) => {
    try {
      // Limit messages to last 50 to prevent localStorage from growing too large
      const limitedState = {
        ...state,
        messages: state.messages.slice(-50)
      };
      localStorage.setItem('aiChatbotState', JSON.stringify(limitedState));
    } catch (error) {
      console.error('Error persisting chat state:', error);
      // If localStorage is full, clear it and try again with minimal state
      if (error.name === 'QuotaExceededError') {
        localStorage.removeItem('aiChatbotState');
        try {
          localStorage.setItem('aiChatbotState', JSON.stringify({
            messages: state.messages.slice(-10),
            currentStep: state.currentStep,
            selectedRequestType: state.selectedRequestType,
            selectedServiceCategory: state.selectedServiceCategory,
            chatHistory: []
          }));
        } catch (retryError) {
          console.error('Failed to persist even minimal state:', retryError);
        }
      }
    }
  };

  // Persist state whenever important state changes
  useEffect(() => {
    const stateToPersist = {
      messages,
      currentStep,
      selectedRequestType,
      selectedServiceCategory,
      chatHistory,
      inputValue,
      uploadedDocuments,
      complaintData
    };
    persistState(stateToPersist);
  }, [messages, currentStep, selectedRequestType, selectedServiceCategory, chatHistory, inputValue, uploadedDocuments, complaintData]);

  // Auto scroll
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const addMessage = (message) => {
    const newMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
      ...message,
    };
    setMessages((prev) => [...prev, newMessage]);
  };

  // Enhanced document requirements with smart categorization
  const getRequiredDocuments = (requestType, serviceCategory) => {
    const documentRequirements = {
      'File Complaint': {
        'Electricity': [
          'Issue Photos/Videos 📸',
          'Previous Bills (if billing related) 🧾'
        ],
        'Water': [
          'Issue Photos/Videos 📸',
          'Water Meter Reading (if applicable) 📊'
        ],
        'Gas': [
          'Issue Photos/Videos 📸',
          'Safety Certificate (if applicable) ⚠️'
        ],
        'Sanitation': [
          'Issue Photos/Videos 📸',
          'Location Details 📍'
        ],
        'Government Documents': [
          'Issue Photos/Videos 📸',
          'Supporting Documents 📄'
        ],
        'Other Facilities': [
          'Issue Photos/Videos 📸',
          'Relevant Documents 📄'
        ]
      },
      'Service Request': {
        'Electricity': [
          'Aadhaar Card ✍️',
          'Passport Size Photo 📸',
          'Address Proof 🏠',
          'Property Documents 📜',
          'Previous Bills (if applicable) 🧾'
        ],
        'Water': [
          'Aadhaar Card ✍️',
          'Address Proof 🏠',
          'Property Documents 📜',
          'Panchayat Permission Letter 🏢',
          'Building Plan (if applicable) 🏗️'
        ],
        'Gas': [
          'Aadhaar Card ✍️',
          'Passport Size Photo 📸',
          'Address Proof 🏠',
          'Property Documents 📜',
          'Safety Certificate ⚠️'
        ],
        'Sanitation': [
          'Aadhaar Card ✍️',
          'Passport Size Photo 📸',
          'Address Proof 🏠',
          'Property Documents 📜',
          'Site Photo 📷'
        ],
        'Government Documents': [
          'Aadhaar Card ✍️',
          'Address Proof 🏠',
          'Supporting Documents 📄',
          'Income Certificate (if applicable) 💰'
        ],
        'Other Facilities': [
          'Aadhaar Card ✍️',
          'Address Proof 🏠',
          'Property Documents 📜',
          'Relevant Documents 📄'
        ]
      }
    };

    return documentRequirements[requestType]?.[serviceCategory] || [
      'Identity Proof ✍️',
      'Address Proof 🏠',
      'Supporting Documents 📄'
    ];
  };

  // Improved: Helper to normalize and validate address input
  const normalizeAddress = (input) => {
    // Accepts rural/colloquial formats, tries to extract building, street, city, state, pin
    if (!input) return '';
    let address = input.trim();
    // Remove extra spaces, fix commas
    address = address.replace(/\s*,\s*/g, ', ').replace(/\s+/g, ' ');
    // If address contains at least street and city, accept it
    const parts = address.split(',');
    if (parts.length >= 3) return address;
    // If only one part, not enough info
    return '';
  };

  // Improved: Helper to validate phone number
  const normalizePhone = (input) => {
    const match = input.match(/(\d{10,12})/);
    return match ? match[1] : '';
  };

  // Improved: Helper to validate account number
  const normalizeAccount = (input) => {
    const match = input.match(/(\d{6,12})/);
    return match ? match[1] : '';
  };

  // Improved: Helper to validate email
  const normalizeEmail = (input) => {
    const match = input.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/);
    return match ? match[1] : '';
  };

  // Improved: Enhanced information extraction with better parsing and normalization
  const extractComplaintInfo = (messages) => {
    const complaintInfo = {
      requestType: selectedRequestType,
      serviceCategory: selectedServiceCategory,
      description: '',
      accountNumber: '',
      address: '',
      contactPhone: '',
      contactEmail: '',
      contactName: '',
      issueDate: '',
      preferredServiceDate: '',
      issueTime: '',
      requiredDocuments: getRequiredDocuments(selectedRequestType, selectedServiceCategory)
    };

    // Get all user messages for analysis
    const userMessages = messages.filter(msg => msg.type === 'user' && msg.content);

    if (userMessages.length === 0) return complaintInfo;

    // Name: extract exactly as entered - improved logic
    complaintInfo.contactName = extractName(userMessages);

    // Description: Extract the main issue description more intelligently
    let primaryDescription = '';
    
    for (let i = 0; i < userMessages.length; i++) {
      const msg = userMessages[i].content.trim();
      
      // Skip system messages and pure data fields
      if (msg.length > 10 && 
          !msg.match(/^my name is/i) && 
          !msg.match(/^\d{6,17}$/) &&  // Pure account number (extended for gas)
          !msg.match(/^\d{10,11}$/) && // Pure phone number
          !msg.match(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/) && // Pure email
          !msg.match(/^[\d\s\-\+\(\)]{10,15}$/) && // Pure phone with formatting
          !msg.includes('This is about') && // Category selection message
          !msg.includes('I want to submit') && // Request type selection message
          !msg.includes('file this complaint') && // Submission requests
          !msg.includes('submit this complaint') && // Submission requests
          !msg.includes('submit this request') && // Service request submission
          !msg.includes('IT IS MY GAS ACCOUNT NUMBER') && // Account clarification
          !msg.includes('IS MY PHONE NUMBER') && // Phone clarification
          !msg.includes('NEED A NEW ONE') && // New connection clarification
          !msg.toLowerCase().includes('skip') && !msg.toLowerCase().includes('new connection') &&
          !msg.toLowerCase().includes('hi') && !msg.toLowerCase().includes('hello') && // Greeting messages
          !msg.toLowerCase().includes('done') && msg.toLowerCase() !== 'done') { // Skip "done" responses
      
        // Clean the message of account numbers and phone numbers
        let cleanedMsg = msg;
        
        // Remove account numbers (6-17 digits for gas) from description
        cleanedMsg = cleanedMsg.replace(/\b\d{6,17}\b/g, '').trim();
        
        // Remove phone numbers (10-11 digits) from description  
        cleanedMsg = cleanedMsg.replace(/\b\d{10,11}\b/g, '').trim();
        
        // Remove addresses (comma-separated location info) from description
        cleanedMsg = cleanedMsg.replace(/[A-Za-z0-9\s]+,\s*[A-Za-z\s]+,\s*[A-Za-z\s\-\d]+/g, '').trim();
        
        // Remove extra commas and spaces
        cleanedMsg = cleanedMsg.replace(/,\s*,/g, ',').replace(/^\s*,\s*|\s*,\s*$/g, '').trim();
        
        if (cleanedMsg.length > 5) {
          // Look for service request keywords vs complaint keywords
          const serviceKeywords = ['need', 'want', 'apply', 'request', 'connection', 'installation', 'service'];
          const complaintKeywords = ['lost', 'missing', 'stolen', 'problem', 'issue', 'broken', 'damaged', 'leaking', 'outage', 'failure'];
          
          const hasServiceKeyword = serviceKeywords.some(keyword => cleanedMsg.toLowerCase().includes(keyword));
          const hasComplaintKeyword = complaintKeywords.some(keyword => cleanedMsg.toLowerCase().includes(keyword));
          
          // For service requests, prioritize service keywords
          if (selectedRequestType === 'Service Request' && hasServiceKeyword && !primaryDescription) {
            primaryDescription = cleanedMsg;
          } else if (selectedRequestType === 'File Complaint' && hasComplaintKeyword && !primaryDescription) {
            primaryDescription = cleanedMsg;
          } else if (!primaryDescription) {
            // If no primary description yet, use this
            primaryDescription = cleanedMsg;
          }
        }
      }
    }
    
    // Construct the final description
    if (primaryDescription) {
      complaintInfo.description = primaryDescription.replace(/\.\s*\./g, '.').trim();
    }

    // If no description found through the above method, fall back to the first substantial message
    if (!complaintInfo.description) {
      const firstSubstantialMessage = userMessages.find(msg => 
        msg.content.length > 15 && 
        !msg.content.match(/^\d+$/) &&
        !msg.content.includes('@') &&
        !msg.content.includes('This is about') &&
        !msg.content.includes('I want to submit') &&
        !msg.content.includes('NEED A NEW ONE') &&
        !msg.content.toLowerCase().includes('skip') && !msg.content.toLowerCase().includes('new connection') &&
        !msg.content.toLowerCase().includes('hi') && !msg.content.toLowerCase().includes('hello') &&
        msg.content.toLowerCase() !== 'done'
      );
      
      if (firstSubstantialMessage) {
        let cleanedMsg = firstSubstantialMessage.content;
        cleanedMsg = cleanedMsg.replace(/\b\d{6,17}\b/g, '').trim();
        cleanedMsg = cleanedMsg.replace(/\b\d{10,11}\b/g, '').trim();
        cleanedMsg = cleanedMsg.replace(/[A-Za-z0-9\s]+,\s*[A-Za-z\s]+,\s*[A-Za-z\s\-\d]+/g, '').trim();
        cleanedMsg = cleanedMsg.replace(/,\s*,/g, ',').replace(/^\s*,\s*|\s*,\s*$/g, '').trim();
        
        if (cleanedMsg.length > 5) {
          complaintInfo.description = cleanedMsg;
        }
      }
    }

    // Enhanced account number extraction - FIXED to handle skip responses
    for (let i = userMessages.length - 1; i >= 0; i--) {
      const msg = userMessages[i].content;
      
      // Check for skip or new connection responses FIRST
      if (msg.toLowerCase().includes('skip') || 
          msg.toLowerCase().includes('new connection') ||
          msg.toLowerCase().trim() === 'skip' ||
          msg.toLowerCase().trim() === 'new connection' ||
          msg.toLowerCase().includes('new') && msg.toLowerCase().includes('connection')) {
        complaintInfo.accountNumber = 'skip'; // Mark as skipped
        break;
      }
      
      // Special handling for explicit account number clarification
      if (msg.includes('IT IS MY GAS ACCOUNT NUMBER') || msg.includes('ACCOUNT NUMBER')) {
        const accountMatches = msg.match(/\b\d{6,17}\b/g);
        if (accountMatches) {
          // Take the first number that's not 10-11 digits (phone length)
          for (const match of accountMatches) {
            if (match.length !== 10 && match.length !== 11) {
              complaintInfo.accountNumber = match;
              break;
            }
          }
        }
        if (complaintInfo.accountNumber) break;
      }
      
      // Look for account number patterns - should be 6-17 digits for gas
      const accountMatches = msg.match(/\b\d{6,17}\b/g);
      if (accountMatches) {
        for (const match of accountMatches) {
          // For gas, 17 digits is likely account number, not phone
          if (match.length === 17 || (match.length >= 6 && match.length <= 9) || match.length === 12) {
            // Additional validation: not part of a longer number sequence
            const beforeMatch = msg.substring(0, msg.indexOf(match));
            const afterMatch = msg.substring(msg.indexOf(match) + match.length);
            
            // Skip if this number is part of a longer sequence
            if (!beforeMatch.match(/\d$/) && !afterMatch.match(/^\d/)) {
              complaintInfo.accountNumber = match;
              break;
            }
          }
        }
        if (complaintInfo.accountNumber) break;
      }
    }

    // Enhanced phone number extraction
    for (let i = userMessages.length - 1; i >= 0; i--) {
      const msg = userMessages[i].content;
      
      // Special handling for explicit phone number clarification
      if (msg.includes('IS MY PHONE NUMBER') || msg.includes('PHONE NUMBER')) {
        const phoneMatches = msg.match(/\b\d{10,11}\b/g);
        if (phoneMatches) {
          complaintInfo.contactPhone = phoneMatches[0];
          break;
        }
      }
      
      // Look specifically for 10-11 digit numbers that are likely phone numbers
      const phoneMatches = msg.match(/\b\d{10,11}\b/g);
      if (phoneMatches) {
        for (const match of phoneMatches) {
          // Additional validation: ensure it's not part of a longer number
          const beforeMatch = msg.substring(0, msg.indexOf(match));
          const afterMatch = msg.substring(msg.indexOf(match) + match.length);
          
          if (!beforeMatch.match(/\d$/) && !afterMatch.match(/^\d/)) {
            complaintInfo.contactPhone = match;
            break;
          }
        }
        if (complaintInfo.contactPhone) break;
      }
    }

    // Don't confuse account and phone numbers
    if (complaintInfo.accountNumber && complaintInfo.contactPhone && 
        complaintInfo.accountNumber === complaintInfo.contactPhone) {
      // If it's 10-11 digits, it's more likely a phone number, clear account
      if (complaintInfo.accountNumber.length === 10 || complaintInfo.accountNumber.length === 11) {
        complaintInfo.contactPhone = complaintInfo.accountNumber;
        complaintInfo.accountNumber = ''; // Clear account number
      }
    }

    // Email: look for any message with a valid email
    for (let i = userMessages.length - 1; i >= 0; i--) {
      const email = normalizeEmail(userMessages[i].content);
      if (email) {
        complaintInfo.contactEmail = email;
        break;
      }
    }

    // Enhanced Address: look for address patterns with better recognition
    for (let i = userMessages.length - 1; i >= 0; i--) {
      const msg = userMessages[i].content;
      
      // Skip obvious non-address messages
      if (msg.toLowerCase().includes('skip') || 
          msg.toLowerCase().includes('hi') || 
          msg.toLowerCase().includes('hello') ||
          msg.toLowerCase() === 'done' ||
          msg.match(/^[A-Z][A-Z\s]{2,}$/) || // All caps names
          msg.match(/^\d+$/) || // Pure numbers
          msg.includes('@')) { // Email
        continue;
      }
      
      // Look for address patterns - IMPROVED LOGIC
      // Check for patterns like "building/number space name , area , city - pincode"
      const addressPatterns = [
        // Pattern 1: "r54 dacb amirthigam , nolumbur , chennai - 37"
        /^[a-zA-Z0-9\s]+(,\s*[a-zA-Z\s]+){2,}/i,
        // Pattern 2: "building area city"
        /^[a-zA-Z0-9\s]+\s*,\s*[a-zA-Z\s]+\s*,\s*[a-zA-Z\s\-\d]+$/i,
        // Pattern 3: Simple comma-separated address
        /^[a-zA-Z0-9\s]+,.*,.*$/i
      ];
      
      const isAddressLike = addressPatterns.some(pattern => pattern.test(msg.trim()));
      
      if (isAddressLike && msg.includes(',') && msg.trim().length > 15) {
        // Additional validation: should have at least 2 commas or contain location indicators
        const commaCount = (msg.match(/,/g) || []).length;
        const hasLocationWords = /\b(street|road|avenue|nagar|colony|area|district|city|town|village|pin|pincode|chennai|mumbai|delhi|bangalore|hyderabad|kolkata|pune)\b/i.test(msg);
        
        if (commaCount >= 2 || hasLocationWords) {
          let cleanAddress = msg.trim();
          // Remove account numbers and phone numbers but keep the address structure
          cleanAddress = cleanAddress.replace(/\b\d{6,17}\b/g, '').trim();
          cleanAddress = cleanAddress.replace(/,\s*,/g, ',').replace(/^\s*,\s*|\s*,\s*$/g, '').trim();
          
          if (cleanAddress.length > 10 && cleanAddress.includes(',')) {
            complaintInfo.address = cleanAddress;
            break;
          }
        }
      }
    }

    // Improved Issue date extraction with better validation
    const extractIssueDate = (messages) => {
      for (let i = messages.length - 1; i >= 0; i--) {
        const msg = messages[i].content.toLowerCase();
        
        // Look for specific time-related phrases first (highest priority)
        const timePatterns = [
          /\b(today|yesterday|this morning|this evening|this afternoon|last night)\b/,
          /\b(since yesterday|since today|since this morning)\b/,
          /\b(for the past \d+\s*(?:hours?|days?|weeks?))\b/,
          /\b(past \d+\s*(?:hours?|days?|weeks?))\b/, // Added "past" pattern
          /\b(\d+\s*(?:hours?|days?|weeks?))\b/,
          /\b(last week|this week|last month)\b/,
          /\b(started (?:today|yesterday|this morning))\b/,
          /\b(began (?:today|yesterday|this morning))\b/,
          /\b(\d+\s*(?:hours?|days?|weeks?))\b/ // Simple duration like "4 hours", "2 days"
        ];
        
        for (const pattern of timePatterns) {
          const match = msg.match(pattern);
          if (match) {
            const result = match[1] || match[0];
            console.log('🔍 Issue date match found:', result); // Debug log
            return result;
          }
        }
        
        // Look for proper date formats (lower priority)
        const datePatterns = [
          /\b(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})\b/,
          /\b(\d{1,2}\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w*\s+\d{4})\b/i,
          /\b((?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w*\s+\d{1,2},?\s+\d{4})\b/i
        ];
        
        for (const pattern of datePatterns) {
          const match = msg.match(pattern);
          if (match) {
            // Additional validation: ensure it's not part of an address or ID
            const context = msg.substring(Math.max(0, msg.indexOf(match[0]) - 20), msg.indexOf(match[0]) + match[0].length + 20);
            
            // Skip if it appears to be part of an address, ID, or random number sequence
            if (!context.includes('address') && !context.includes('id') && !context.includes('account')) {
              const result = match[1] || match[0];
              console.log('🔍 Issue date match found:', result); // Debug log
              return result;
            }
          }
        }
      }
      return '';
    };
    
    complaintInfo.issueDate = extractIssueDate(userMessages);

    // New function to extract preferred service date for service requests
    const extractPreferredServiceDate = (messages) => {
      for (let i = messages.length - 1; i >= 0; i--) {
        const msg = messages[i].content.toLowerCase();
        
        // Look for service timing phrases - ACCEPT ANY TIME-RELATED INPUT
        const serviceTimePatterns = [
          /\b(asap|immediately|urgent|emergency)\b/,
          /\b(next week|this week|next month|next year)\b/, // Added next year
          /\b(tomorrow|day after tomorrow)\b/,
          /\b(within \d+\s*(?:days?|weeks?|months?|years?))\b/, // Added months and years
          /\b(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})\b/,
          /\b(\d{1,2}\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w*\s+\d{4})\b/i,
          /\b((?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w*\s+\d{1,2},?\s+\d{4})\b/i,
          /\b(soon|later|sometime|when possible|flexible)\b/, // Added flexible options
          /\b(after \w+|before \w+)\b/ // Added relative timing
        ];
        
        for (const pattern of serviceTimePatterns) {
          const match = msg.match(pattern);
          if (match) {
            return match[1] || match[0];
          }
        }
      }
      return '';
    };
    
    complaintInfo.issueDate = extractIssueDate(userMessages);
    complaintInfo.preferredServiceDate = extractPreferredServiceDate(userMessages);

    // Debug logging
    console.log('🔍 Extracted Info:', complaintInfo);
    console.log('🔍 User Messages:', userMessages.map(m => m.content));
    
    return complaintInfo;
  };

  // Improved: Helper to extract name exactly as entered
  const extractName = (messages) => {
    for (let i = 0; i < messages.length; i++) { // Forward iteration to get first name
      const msg = messages[i].content;
      
      // Skip obvious non-name messages
      if (msg.toLowerCase().includes('skip') || 
          msg.toLowerCase().includes('new connection') ||
          msg.match(/^\d+$/) ||
          msg.includes('@') ||
          msg.includes('This is about') ||
          msg.includes('I want to submit')) {
        continue;
      }
      
      // ACCEPT ANY REASONABLE NAME FORMAT - don't be too strict
      
      // Look for exact name patterns first
      let match = msg.match(/^([A-Z][A-Z\s]{2,})$/); // All caps name like "S ABISHEAK"
      if (match) return match[1].trim();
      
      // Match "my name is ..." or "I am ..." or "This is ..."
      match = msg.match(/(?:my name is|i am|this is)\s+([a-zA-Z .'-]{2,})/i);
      if (match) return match[1].trim();
      
      // Also try "name: ..."
      match = msg.match(/name\s*[:\-]\s*([a-zA-Z .'-]{2,})/i);
      if (match) return match[1].trim();
      
      // IMPROVED: Accept proper case names (e.g., "John Doe", "s abisheak")
      match = msg.match(/^([a-zA-Z][a-zA-Z\s]{2,})$/);
      if (match && msg.length >= 3 && msg.length <= 50) {
        // Convert to proper case for display
        const name = match[1].trim();
        return name.split(' ').map(word => 
          word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
        ).join(' ');
      }
    }
    return '';
  };

  // Update specific complaint information based on user input
  const updateComplaintInfo = (field, value) => {
    setComplaintData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Fallback response system when AI service fails
  const getFallbackResponse = (messageText) => {
    const lowerMessage = messageText.toLowerCase();
    
    // Basic intent detection for fallback responses
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
      return "Hello! I'm here to help you with your government service request. How can I assist you today?";
    }
    
    if (lowerMessage.includes('complaint') || lowerMessage.includes('issue') || lowerMessage.includes('problem')) {
      return "I understand you have a complaint or issue. Please describe what's happening and I'll help you file a complaint.";
    }
    
    if (lowerMessage.includes('service') || lowerMessage.includes('request') || lowerMessage.includes('apply')) {
      return "I can help you with service requests. Please tell me what service you need and I'll guide you through the process.";
    }
    
    if (lowerMessage.includes('electricity') || lowerMessage.includes('power') || lowerMessage.includes('bill')) {
      return "For electricity-related issues, I'll need to know: What's the problem? What's your address? Do you have an account number?";
    }
    
    if (lowerMessage.includes('water') || lowerMessage.includes('supply') || lowerMessage.includes('leak')) {
      return "For water-related issues, I'll need to know: What's the problem? What's your address? Do you have an account number?";
    }
    
    if (lowerMessage.includes('address') || lowerMessage.includes('location')) {
      return "Please provide your complete address so I can help you better.";
    }
    
    if (lowerMessage.includes('thank') || lowerMessage.includes('thanks')) {
      return "You're welcome! I'm here to help. Is there anything else you need assistance with?";
    }
    
    // Default fallback response
    return "I understand you're asking about government services. Please provide more details about what you need help with, and I'll do my best to assist you.";
  };

  // Intelligent submission intent detection
  const detectSubmissionIntent = (messageText) => {
    const lowerMessage = messageText.toLowerCase();
    
    // Direct submission keywords
    const directKeywords = [
      'submit', 'file', 'send', 'proceed', 'continue', 'go ahead', 'process',
      'complete', 'finish', 'done', 'ready', 'apply', 'register'
    ];
    
    // Context keywords that indicate submission when combined
    const contextKeywords = [
      'complaint', 'request', 'application', 'form', 'details', 'information'
    ];
    
    // Phrases that indicate readiness to submit
    const readinessIndicators = [
      'i am ready', 'ready to', 'let\'s proceed', 'let\'s continue', 'let\'s go',
      'move forward', 'next step', 'what\'s next', 'how to proceed', 'now what',
      'that\'s all', 'that\'s everything', 'no more', 'nothing else', 'all done',
      'finished', 'complete now', 'ready now', 'good to go'
    ];
    
    // Check for direct submission intent
    const hasDirectIntent = directKeywords.some(keyword => 
      lowerMessage.includes(keyword) && 
      (contextKeywords.some(context => lowerMessage.includes(context)) || 
       lowerMessage.includes('this') || lowerMessage.includes('my'))
    );
    
    // Check for readiness indicators
    const hasReadinessIntent = readinessIndicators.some(phrase => 
      lowerMessage.includes(phrase)
    );
    
    // Check for completion indicators
    const hasCompletionIntent = (
      (lowerMessage.includes('done') || lowerMessage.includes('finished')) &&
      (lowerMessage.includes('with') || lowerMessage.includes('now') || lowerMessage.includes('all'))
    ) || (
      lowerMessage.includes('all') && 
      (lowerMessage.includes('set') || lowerMessage.includes('good') || lowerMessage.includes('ready'))
    );
    
    return hasDirectIntent || hasReadinessIntent || hasCompletionIntent;
  };

  // STEP 3: Free chat conversation - ENHANCED with validation
  const handleSendMessage = async (messageText, attachments = []) => {
    if (!messageText.trim() && attachments.length === 0) return;

    addMessage({
      type: 'user',
      content: messageText,
      attachments: attachments,
    });

    setInputValue('');
    setIsLoading(true);
    setIsTyping(true);

    try {
      // Enhanced check for information that should be processed
      const containsInfo = messageText.length > 1 && (
        messageText.includes('@') || // Email
        /\d{10,11}/.test(messageText) || // Phone number
        /\d{6,17}/.test(messageText) || // Account number (extended for gas)
        messageText.includes(',') || // Address - IMPORTANT
        messageText.includes('street') || messageText.includes('road') || messageText.includes('avenue') || // Address indicators
        messageText.includes('yesterday') || messageText.includes('today') || messageText.includes('morning') || messageText.includes('evening') || // Time indicators
        messageText.includes('past') || messageText.includes('hours') || messageText.includes('days') || messageText.includes('weeks') || // Duration indicators
        messageText.includes('ACCOUNT NUMBER') || messageText.includes('PHONE NUMBER') || // Explicit clarifications
        messageText.toLowerCase().includes('skip') || messageText.toLowerCase().includes('new connection') || // Skip responses
        messageText.toLowerCase().includes('next') || messageText.toLowerCase().includes('asap') || messageText.toLowerCase().includes('soon') || // Date responses
        messageText.match(/^[A-Z][A-Z\s]{2,}$/) || // All caps names like "S ABISHEAK"
        messageText.match(/^[A-Z][a-z]+(?:\s+[A-Z][a-z]*){1,3}$/) || // Proper names
        messageText.toLowerCase().includes('connection') || messageText.toLowerCase().includes('house') || messageText.toLowerCase().includes('home') || // Service descriptions
        messageText.toLowerCase().includes('electricity') || messageText.toLowerCase().includes('water') || messageText.toLowerCase().includes('gas') || // Service types
        /^[a-zA-Z0-9\s]+,.*,.*$/.test(messageText) || // Address pattern with commas
        messageText.toLowerCase().includes('need') || messageText.toLowerCase().includes('want') || messageText.toLowerCase().includes('apply') || // Service request words
        /^\d+\s*(hours?|days?|weeks?|months?)(\s+ago)?$/i.test(messageText.trim()) || // Time duration patterns like "4 hours", "2 days ago"
        messageText.trim().length >= 3 // Accept any response that's at least 3 characters as potentially valid info
      );

      // After processing, check if we have enough information to submit
      const updatedMessages = [...messages, {
        id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        type: 'user',
        content: messageText,
        timestamp: new Date(),
      }];

      // Use improved extraction
      const complaintInfo = extractComplaintInfo(updatedMessages);

      // Check what info we need next BEFORE processing containsInfo
      const nextRequiredInfo = getNextRequiredInfo(complaintInfo);

      // ENHANCED VALIDATION: If user provided info, validate it
      if (containsInfo && nextRequiredInfo) {
        // Get the ACTUAL field that was just filled based on the input content
        const actualFieldProvided = detectFieldFromInput(messageText, complaintInfo, nextRequiredInfo.field);
        
        const validation = validateFieldInput(actualFieldProvided, messageText, selectedServiceCategory);
        
        if (!validation.isValid) {
          // Invalid input - ask again with specific error message
          addMessage({
            type: 'ai',
            content: `❌ **Invalid Input**\n\n${validation.message}\n\n${nextRequiredInfo.question}`,
            isSystemMessage: false,
          });
          
          setIsLoading(false);
          setIsTyping(false);
          return;
        } else {
          // Valid input - show acknowledgment
          addMessage({
            type: 'ai',
            content: `✅ **Information Received!** I've noted that down. Let me check what else we need...`,
            isSystemMessage: false,
          });
        }
      }

      // Enhanced submission detection - using intelligent intent detection
      const isSubmissionRequest = detectSubmissionIntent(messageText);

      // Check if we have all required information
      const hasAllRequiredInfo = !nextRequiredInfo;
      const hasMinimumInfo = (
        complaintInfo.requestType &&
        complaintInfo.serviceCategory &&
        complaintInfo.description &&
        complaintInfo.description.length >= 5 &&
        complaintInfo.address &&
        complaintInfo.address.length >= 8 && // Reduced from 10 to 8
        complaintInfo.contactName &&
        complaintInfo.contactName.length >= 3
      );

      // AUTO-SUBMISSION: If we have all required info and user provided new info, auto-proceed to submission
      if (hasAllRequiredInfo && hasMinimumInfo && containsInfo) {
        // INSTEAD OF AUTO-SUBMISSION, FORCE DOCUMENT STEP
        console.log('🔄 All basic info collected, forcing document step...');
        
        // Clear the asked fields when we move to documents
        setAskedFields(new Set());
        
        // Store the complaint data and move to DOCUMENT STEP (not submission)
        setComplaintData(complaintInfo);
        setCurrentStep('document-upload');
        
        const isServiceRequest = complaintInfo.requestType === 'Service Request';
        const requestTypeLabel = isServiceRequest ? 'service request' : 'complaint';
        
        setTimeout(() => {
          const requiredDocs = complaintInfo.requiredDocuments || [];
          const uploadedDocs = Object.keys(uploadedDocuments);
          const missingDocs = requiredDocs.filter(doc => !uploadedDocs.includes(doc));
          
          let documentMessage = `📸 **Perfect! I have all the basic information.**\n\nNow let's collect the required documents for your ${complaintInfo.serviceCategory} ${requestTypeLabel}:\n\n✅ **Name**: ${complaintInfo.contactName}\n✅ **Description**: ${complaintInfo.description}\n✅ **Address**: ${complaintInfo.address}\n${complaintInfo.contactPhone ? `✅ **Phone**: ${complaintInfo.contactPhone}\n` : ''}${complaintInfo.contactEmail ? `✅ **Email**: ${complaintInfo.contactEmail}\n` : ''}${complaintInfo.accountNumber ? `✅ **Account Number**: ${complaintInfo.accountNumber}\n` : ''}${complaintInfo.preferredServiceDate ? `✅ **Preferred Date**: ${complaintInfo.preferredServiceDate}\n` : ''}${complaintInfo.issueDate ? `✅ **Issue Date**: ${complaintInfo.issueDate}\n` : ''}\n\n**Required Documents:**\n${requiredDocs.map(doc => `• ${doc}`).join('\n')}\n\n**Uploaded:**\n${uploadedDocs.length > 0 ? uploadedDocs.map(doc => `✅ ${doc}`).join('\n') : 'None uploaded yet'}\n\n**Missing:**\n${missingDocs.map(doc => `❌ ${doc}`).join('\n')}\n\nPlease upload the required documents using the file upload section below, or type "skip documents" if you want to submit without documents, or say "submit" to proceed to submission.`;
          
          addMessage({
            type: 'ai',
            content: documentMessage,
            isSystemMessage: false,
          });
        }, 1000);
        
        setIsLoading(false);
        setIsTyping(false);
        return;
      }

      // Improved logic: only ask new questions if we haven't asked this field recently AND we actually need it
      const shouldAskQuestion = nextRequiredInfo && 
        !askedFields.has(nextRequiredInfo.field) && 
        currentStep === 'conversation' &&
        !isSubmissionRequest;

      // MANUAL SUBMISSION: If user explicitly wants to submit
      if (isSubmissionRequest) {
        if (hasMinimumInfo) {
          // Clear the asked fields when we move to submission
          setAskedFields(new Set());
          
          // Store the complaint data and move to ready-to-submit
          setComplaintData(complaintInfo);
          setCurrentStep('ready-to-submit');
          
          const isServiceRequest = complaintInfo.requestType === 'Service Request';
          const requestTypeLabel = isServiceRequest ? 'service request' : 'complaint';
          
          addMessage({
            type: 'ai',
            content: `📋 **Ready to Submit!**\n\nI have collected the following information for your ${requestTypeLabel}:\n\n✅ **Name**: ${complaintInfo.contactName}\n✅ **Description**: ${complaintInfo.description}\n✅ **Address**: ${complaintInfo.address}\n${complaintInfo.contactPhone ? `✅ **Phone**: ${complaintInfo.contactPhone}\n` : ''}${complaintInfo.contactEmail ? `✅ **Email**: ${complaintInfo.contactEmail}\n` : ''}${complaintInfo.accountNumber ? `✅ **Account Number**: ${complaintInfo.accountNumber}\n` : ''}${complaintInfo.preferredServiceDate ? `✅ **Preferred Date**: ${complaintInfo.preferredServiceDate}\n` : ''}${complaintInfo.issueDate ? `✅ **Issue Date**: ${complaintInfo.issueDate}\n` : ''}\n\nClick the "Submit ${isServiceRequest ? 'Service Request' : 'Complaint'}" button below to proceed.`,
            isSystemMessage: false,
          });
          
          setIsLoading(false);
          setIsTyping(false);
          return;
        } else {
          const isServiceRequest = complaintInfo.requestType === 'Service Request';
          const requestTypeLabel = isServiceRequest ? 'service request' : 'complaint';
          
          addMessage({
            type: 'ai',
            content: `❌ **Missing Required Information**\n\nI need more information before I can submit your ${requestTypeLabel}. Please provide:\n\n${!complaintInfo.contactName || complaintInfo.contactName.length < 3 ? '• Your full name\n' : ''}${!complaintInfo.description || complaintInfo.description.length < 5 ? '• Service/issue description\n' : ''}${!complaintInfo.address || complaintInfo.address.length < 8 ? '• Complete address\n' : ''}\n\nPlease provide the missing information and I'll help you submit your ${requestTypeLabel}.`,
            isSystemMessage: false,
          });
          
          setIsLoading(false);
          setIsTyping(false);
          return;
        }
      }

      // CRITICAL FIX: Only ask questions if we actually need new information AND haven't asked recently
      if (shouldAskQuestion) {
        // Mark this field as asked ONLY when we actually ask the question
        setAskedFields(prev => new Set([...prev, nextRequiredInfo.field]));
        setIsWaitingForResponse(true);
        
        // Clear this field from asked fields after some time to allow re-asking if needed
        setTimeout(() => {
          setAskedFields(prev => {
            const newSet = new Set(prev);
            newSet.delete(nextRequiredInfo.field);
            return newSet;
          });
        }, 15000); // Clear after 15 seconds
        
        // Shorter delay to make it feel more responsive
        setTimeout(() => {
          addMessage({
            type: 'ai',
            content: nextRequiredInfo.question,
            isSystemMessage: false,
          });
          setTimeout(() => {
            setIsWaitingForResponse(false);
          }, 8000); // Reduced timeout
        }, 800); // Reduced delay
        
        setIsLoading(false);
        setIsTyping(false);
        return;
      }

      // CRITICAL: Always check for document upload step when all basic info is complete
      if (hasAllRequiredInfo && hasMinimumInfo && currentStep === 'conversation' && !isSubmissionRequest) {
        // FORCE DOCUMENT UPLOAD STEP - this should always happen
        console.log('🔄 Moving to document upload step - all basic info collected');
        
        setTimeout(() => {
          const requiredDocs = complaintInfo.requiredDocuments || [];
          const uploadedDocs = Object.keys(uploadedDocuments);
          const missingDocs = requiredDocs.filter(doc => !uploadedDocs.includes(doc));
          
          const isServiceRequest = complaintInfo.requestType === 'Service Request';
          const requestTypeLabel = isServiceRequest ? 'service request' : 'complaint';
          
          let documentMessage = `📸 **Perfect! I have all the basic information.**\n\nNow let's collect the required documents for your ${complaintInfo.serviceCategory} ${requestTypeLabel}:\n\n✅ **Name**: ${complaintInfo.contactName}\n✅ **Description**: ${complaintInfo.description.substring(0, 100)}${complaintInfo.description.length > 100 ? '...' : ''}\n✅ **Address**: ${complaintInfo.address}\n${complaintInfo.contactPhone ? `✅ **Phone**: ${complaintInfo.contactPhone}\n` : ''}${complaintInfo.contactEmail ? `✅ **Email**: ${complaintInfo.contactEmail}\n` : ''}${complaintInfo.accountNumber ? `✅ **Account Number**: ${complaintInfo.accountNumber}\n` : ''}${complaintInfo.preferredServiceDate ? `✅ **Preferred Date**: ${complaintInfo.preferredServiceDate}\n` : ''}${complaintInfo.issueDate ? `✅ **Issue Date**: ${complaintInfo.issueDate}\n` : ''}\n\n**Required Documents:**\n${requiredDocs.map(doc => `• ${doc}`).join('\n')}\n\n**Uploaded:**\n${uploadedDocs.length > 0 ? uploadedDocs.map(doc => `✅ ${doc}`).join('\n') : 'None uploaded yet'}\n\n**Missing:**\n${missingDocs.map(doc => `❌ ${doc}`).join('\n')}\n\nPlease upload the required documents using the file upload section below, or type "skip documents" if you want to submit without documents, or say "submit" to proceed to submission.`;
          
          addMessage({
            type: 'ai',
            content: documentMessage,
            isSystemMessage: false,
          });
          
          // FORCE move to document upload step
          setCurrentStep('document-upload');
          setComplaintData(complaintInfo);
        }, 1000);
        
        setIsLoading(false);
        setIsTyping(false);
        return;
      }

      // Only show AI response if we're not in structured data collection mode
      if (aiResponse && aiResponse.length > 10 && !hasAllRequiredInfo) {
        addMessage({
          type: 'ai',
          content: aiResponse,
          isSystemMessage: false,
        });
      } else if (!containsInfo && !shouldAskQuestion && !hasAllRequiredInfo) {
        // User seems to be asking a general question during data collection
        addMessage({
          type: 'ai',
          content: `I'm still collecting your information step by step. ${nextRequiredInfo ? `I need: ${nextRequiredInfo.question.split('\n')[0]}` : 'Let me check what information we still need...'}`,
          isSystemMessage: false,
        });
      }

    } catch (error) {
      console.error('❌ Error in handleSendMessage:', error);
      addMessage({
        type: 'ai',
        content: `I apologize, but I encountered an error while processing your request. Please try again later or contact support if the issue persists.`,
        isSystemMessage: false,
      });
    } finally {
      setIsLoading(false);
      setIsTyping(false);
    }
  };

  // Enhanced validation functions for specific field types
  const validateFieldInput = (fieldType, input, serviceCategory) => {
    const trimmedInput = input.trim();
    
    switch (fieldType) {
      case 'contactName':
        if (trimmedInput.length < 2) {
          return { isValid: false, message: "Name must be at least 2 characters long." };
        }
        if (!/^[a-zA-Z\s.'-]+$/.test(trimmedInput)) {
          return { isValid: false, message: "Name can only contain letters, spaces, periods, hyphens, and apostrophes." };
        }
        return { isValid: true };

      case 'contactPhone':
        const phoneNumber = trimmedInput.replace(/\D/g, ''); // Remove non-digits
        if (phoneNumber.length < 10 || phoneNumber.length > 11) {
          return { isValid: false, message: "Phone number must be 10-11 digits long. Please provide a valid phone number." };
        }
        if (!/^[6-9]/.test(phoneNumber)) {
          return { isValid: false, message: "Indian mobile numbers should start with 6, 7, 8, or 9. Please check and re-enter." };
        }
        return { isValid: true };

      case 'contactEmail':
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(trimmedInput)) {
          return { isValid: false, message: "Please enter a valid email address (e.g., name@example.com)." };
        }
        return { isValid: true };

      case 'address':
        if (trimmedInput.length < 10) {
          return { isValid: false, message: "Please provide a complete address with area, city, and pin code." };
        }
        if (!trimmedInput.includes(',')) {
          return { isValid: false, message: "Please provide address in format: Building/Street, Area, City - Pincode" };
        }
        return { isValid: true };

      case 'accountNumber':
        // FIXED: Allow skip responses
        if (trimmedInput.toLowerCase().includes('skip') || 
            trimmedInput.toLowerCase().includes('new connection') ||
            trimmedInput.toLowerCase().trim() === 'skip' ||
            trimmedInput.toLowerCase().trim() === 'new connection') {
          return { isValid: true }; // Allow skip responses
        }
        
        const accountNumber = trimmedInput.replace(/\D/g, ''); // Remove non-digits
        
        // If no digits found but it's a skip response, that's valid
        if (accountNumber.length === 0) {
          return { isValid: true }; // Allow skip responses
        }
        
        // Category-specific validation for actual numbers
        if (serviceCategory === 'Electricity') {
          if (accountNumber.length < 9 || accountNumber.length > 12) {
            return { 
              isValid: false, 
              message: "Electricity account number should be 9-12 digits. Please check your electricity bill and re-enter the correct account number, or type 'skip' for new connections." 
            };
          }
        } else if (serviceCategory === 'Water') {
          if (accountNumber.length < 8 || accountNumber.length > 10) {
            return { 
              isValid: false, 
              message: "Water connection number should be 8-10 digits. Please check your water bill and re-enter the correct connection number, or type 'skip' for new connections." 
            };
          }
        } else if (serviceCategory === 'Gas') {
          if (accountNumber.length < 10 || accountNumber.length > 17) {
            return { 
              isValid: false, 
              message: "Gas customer ID should be 10-17 digits. Please check your gas bill or cylinder booking slip and re-enter the correct customer ID, or type 'skip' for new connections." 
            };
          }
        }
        
        return { isValid: true };

      case 'description':
        if (trimmedInput.length < 5) {
          return { isValid: false, message: "Please provide more details about your complaint or request (at least 5 characters)." };
        }
        return { isValid: true };

      case 'issueDate':
      case 'preferredServiceDate':
        // Accept any reasonable time reference
        if (trimmedInput.length < 3) {
          return { isValid: false, message: "Please provide when the issue started (e.g., 'today', 'yesterday', '2 days ago')." };
        }
        return { isValid: true };

      default:
        return { isValid: true };
    }
  };

  // Function to detect which field was actually provided based on input content
  const detectFieldFromInput = (input, currentInfo, expectedField) => {
    const trimmedInput = input.trim();
    
    // Check for email pattern
    if (trimmedInput.includes('@')) {
      return 'contactEmail';
    }
    
    // Check for phone number pattern (10-11 digits)
    if (/^\d{10,11}$/.test(trimmedInput.replace(/\D/g, ''))) {
      return 'contactPhone';
    }
    
    // Check for account number pattern (6-17 digits, but not phone length)
    const digitsOnly = trimmedInput.replace(/\D/g, '');
    if (digitsOnly.length >= 6 && digitsOnly.length <= 17 && digitsOnly.length !== 10 && digitsOnly.length !== 11) {
      return 'accountNumber';
    }
    
    // Check for address pattern (contains commas)
    if (trimmedInput.includes(',') && trimmedInput.length > 10) {
      return 'address';
    }
    
    // Check for name pattern (letters only, proper length for names)
    if (/^[a-zA-Z\s.'-]+$/.test(trimmedInput) && trimmedInput.length >= 2 && trimmedInput.length <= 50) {
      return 'contactName';
    }
    
    // Check for time/date patterns
    const timePatterns = [
      /\b(today|yesterday|this morning|this evening|this afternoon|last night)\b/i,
      /\b(since yesterday|since today|since this morning)\b/,
      /\b(for the past \d+\s*(?:hours?|days?|weeks?))\b/,
      /\b(past \d+\s*(?:hours?|days?|weeks?))\b/, // Added "past" pattern
      /\b(\d+\s*(?:hours?|days?|weeks?))\b/ // Simple duration like "4 hours", "2 days"
    ];
    
    if (timePatterns.some(pattern => pattern.test(trimmedInput))) {
      if (currentInfo.requestType === 'File Complaint') {
        return 'issueDate';
      } else {
        return 'preferredServiceDate';
      }
    }
    
    // If it's a longer text and doesn't match other patterns, likely a description
    if (trimmedInput.length > 5 && !digitsOnly && !trimmedInput.includes('@') && !trimmedInput.includes(',')) {
      return 'description';
    }
    
    // Fallback to expected field
    return expectedField;
  };

  // --- STEP HANDLER ---
  const renderStepContent = () => {
    if (currentStep === 'greeting') {
      return (
        <RequestTypeSelector onSelect={handleRequestTypeSelection} className="mb-0" />
      );
    }

    if (currentStep === 'service-category') {
      return (
        <ServiceCategorySelector
          onSelect={handleServiceCategorySelection}
          className="mb-4"
        />
      );
    }

    if (currentStep === 'conversation') {
      return (
        <div className="border-t border-border pt-4">
          <MessageInput
            value={inputValue}
            onChange={setInputValue}
            onSend={handleSendMessage}
            disabled={isLoading || isTyping}
            placeholder={`Describe your ${selectedRequestType.toLowerCase()} for ${selectedServiceCategory}...`}
          />
        </div>
      );
    }

    if (currentStep === 'document-upload') {
      return (
        <div className="border-t border-border pt-4">
          <div className={`border rounded-lg p-4 mb-4 ${
            complaintData?.requestType === 'File Complaint' 
              ? 'bg-orange-50 border-orange-200' 
              : 'bg-blue-50 border-blue-200'
          }`}>
            <h3 className={`font-semibold mb-2 ${
              complaintData?.requestType === 'File Complaint' 
                ? 'text-orange-800' 
                : 'text-blue-800'
            }`}>
              {complaintData?.requestType === 'File Complaint' ? '📸 Photo/Evidence Upload' : '📋 Document Upload'}
            </h3>
            <p className={`text-sm mb-3 ${
              complaintData?.requestType === 'File Complaint' 
                ? 'text-orange-700' 
                : 'text-blue-700'
            }`}>
              {complaintData?.requestType === 'File Complaint' 
                ? 'Upload photos or videos of the issue to help with your complaint.'
                : 'Upload the required documents to process your service request.'
              }
            </p>
            
            <div className="space-y-3">
              {complaintData.requiredDocuments?.map((docType) => (
                <div key={docType} className="flex items-center justify-between p-3 bg-white rounded border">
                  <span className="text-sm font-medium">{docType}</span>
                  <div className="flex items-center gap-2">
                    {uploadedDocuments[docType] ? (
                      <span className="text-green-600 text-sm flex items-center gap-1">
                        <Icon name="CheckCircle" size={16} />
                        Uploaded
                      </span>
                    ) : (
                      <div className="flex items-center gap-2">
                        <input
                          type="file"
                          accept=".jpg,.jpeg,.png,.gif,.mp4,.mov,.avi,.pdf"
                          onChange={(e) => {
                            const file = e.target.files[0];
                            if (file) {
                              setUploadedDocuments(prev => ({
                                ...prev,
                                [docType]: {
                                  name: file.name,
                                  size: file.size,
                                  type: file.type,
                                  file: file
                                }
                              }));
                            }
                          }}
                          className="text-xs"
                        />
                        <span className="text-orange-600 text-sm">Optional</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
            
            <div className="mt-4 flex gap-2">
              <Button
                onClick={() => setCurrentStep('conversation')}
                variant="outline"
                size="sm"
              >
                Continue Chat
              </Button>
              <Button
                onClick={() => {
                  // Always allow proceeding to submission from document step
                  setCurrentStep('ready-to-submit');
                }}
                variant="default"
                size="sm"
              >
                Proceed to Submit
              </Button>
            </div>
          </div>
          
          {/* Add message input for document step */}
          <MessageInput
            value={inputValue}
            onChange={setInputValue}
            onSend={handleSendMessage}
            disabled={isLoading || isTyping}
            placeholder="Upload documents above or type 'skip documents' or 'submit' to proceed..."
          />
        </div>
      );
    }

    if (currentStep === 'ready-to-submit') {
      const isServiceRequest = complaintData?.requestType === 'Service Request';
      const requestTypeLabel = isServiceRequest ? 'Service Request' : 'Complaint';
      
      return (
        <div className="border-t border-border pt-4">
          <div className="flex space-x-3">
            <button
              onClick={handleSubmitComplaint}
              disabled={isSubmitting}
              className="flex-1 bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Submitting...' : `✅ Submit ${requestTypeLabel}`}
            </button>
            <button
              onClick={() => setCurrentStep('conversation')}
              className="px-4 py-2 border border-border rounded-lg hover:bg-muted"
            >
              Continue Chat
            </button>
          </div>
        </div>
      );
    }

    if (currentStep === 'submitted') {
      const isServiceRequest = complaintData?.requestType === 'Service Request';
      const requestTypeLabel = isServiceRequest ? 'Service Request' : 'Complaint';
      
      return (
        <div className="border-t border-border pt-4">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center space-x-3">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm">✅</span>
                </div>
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-green-800">{requestTypeLabel} Submitted Successfully!</h3>
                <p className="text-sm text-green-700 mt-1">
                  Your {requestTypeLabel.toLowerCase()} has been submitted and is now under review.
                </p>
              </div>
            </div>
            <div className="mt-4 flex space-x-3">
              <button
                onClick={() => navigate('/citizen-request-tracking')}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
              >
                Track My {requestTypeLabel}
              </button>
              <button
                onClick={() => {
                  // Clear all state completely
                  localStorage.removeItem('aiChatbotState');
                  setCurrentStep('greeting');
                  setSelectedRequestType('');
                  setSelectedServiceCategory('');
                  setMessages([{
                    id: `greeting-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                    type: 'ai',
                    content: "Hello! I'm your AI assistant for government services. I'm here to help you with complaints and service requests. How can I assist you today?",
                    timestamp: new Date(),
                    isSystemMessage: true,
                  }]);
                  setChatHistory([]);
                  setComplaintData({});
                  setUploadedDocuments({});
                  setAskedFields(new Set());
                }}
                className="px-4 py-2 border border-green-200 text-green-700 rounded-lg hover:bg-green-50"
              >
                Submit Another {requestTypeLabel}
              </button>
            </div>
          </div>
        </div>
      );
    }

    return null;
  };

  // Check if complaint is complete enough to submit
  const isComplaintComplete = (complaintInfo) => {
    const hasBasicInfo = (
      complaintInfo.requestType &&
      complaintInfo.serviceCategory &&
      complaintInfo.description &&
      complaintInfo.address
    );

    if (!hasBasicInfo) return false;

    // For complaints, documents are optional if user has basic info
    return true; // Allow submission with just basic info
  };

  // STEP 1: Handle request/complaint selection
  const handleRequestTypeSelection = (type) => {
    if (selectedRequestType) return; // prevent asking again

    setSelectedRequestType(type);

    addMessage({
      type: 'user',
      content: `I want to submit a ${type.toLowerCase()}`,
    });

    addMessage({
      type: 'ai',
      content: `Great! I'll help you with your ${type.toLowerCase()}. Please select the service category this relates to:`,
      isSystemMessage: true,
    });

    setCurrentStep('service-category');
  };

  // STEP 2: Handle category selection with smart guidance
  const handleServiceCategorySelection = async (category) => {
    if (selectedServiceCategory) return; // prevent re-asking

    setSelectedServiceCategory(category);

    addMessage({
      type: 'user',
      content: `This is about ${category}`,
    });

    setIsTyping(true);

    try {
      // Get the required documents for this combination
      const requiredDocs = getRequiredDocuments(selectedRequestType, category);

      let welcomeMessage = '';
      let firstQuestion = '';

      if (selectedRequestType === 'File Complaint') {
        welcomeMessage = `🎯 **Perfect! Let's file your complaint for ${category}.**\n\nI'll help you collect all the necessary information step by step. For complaints, we'll need:\n\n• Issue description - What's the problem?\n• Location details - Where is this happening?\n• Photos/evidence - Visual proof of the issue\n\n`;
        firstQuestion = getNextRequiredInfo({
          requestType: selectedRequestType,
          serviceCategory: category,
          description: '',
          address: '',
          accountNumber: '',
          contactPhone: '',
          contactEmail: '',
          issueDate: ''
        })?.question;
      } else {
        welcomeMessage = `🎯 **Excellent! Let's process your service request for ${category}.**\n\nI'll help you collect all the necessary information step by step. For service requests, we'll need:\n\n• Service details - What service do you need?\n• Location information - Where should this service be provided?\n• Required documents - Identity proof, address proof, etc.\n\n`;
        firstQuestion = getNextRequiredInfo({
          requestType: selectedRequestType,
          serviceCategory: category,
          description: '',
          address: '',
          accountNumber: '',
          contactPhone: '',
          contactEmail: '',
          issueDate: ''
        })?.question;
      }

      // Combine guidance and first question into a single message
      addMessage({
        type: 'ai',
        content: `${welcomeMessage}${firstQuestion ? '\n' + firstQuestion : ''}`,
        isSystemMessage: false,
      });

    } catch (error) {
      console.error('Error generating response:', error);
      addMessage({
        type: 'ai',
        content:
          'I see. Could you please describe your issue in detail so I can better assist you?',
        isSystemMessage: true,
        isError: true,
      });
    } finally {
      setIsTyping(false);
      setCurrentStep('conversation');
    }
  };

  // Handle complaint submission
  const handleSubmitComplaint = async () => {
    if (isSubmitting) return;
    
    // Use either stored complaintData or extract from messages
    const dataToSubmit = Object.keys(complaintData).length > 0 
      ? complaintData 
      : extractComplaintInfo(messages);
    
    console.log('🚀 Submitting data:', dataToSubmit); // Debug log
    
    await submitComplaint(dataToSubmit);
  };

  // Submit complaint/request to database - ENHANCED with better user data handling
  const submitComplaint = async (complaintInfo) => {
    if (isSubmitting) return;
    
    setIsSubmitting(true);
    
    try {
      console.log('📤 Starting submission process...'); // Debug log
      
      // Get fresh token and user info with better error handling
      let token, userInfo;
      try {
        token = await getToken();
        
        // Use user info from the component level useAuth hook
        userInfo = {
          clerkUserId: user?.id || '',
          email: user?.primaryEmailAddress?.emailAddress || complaintInfo.contactEmail || '',
          name: user?.fullName || complaintInfo.contactName || 'Anonymous User',
          phone: user?.primaryPhoneNumber?.phoneNumber || complaintInfo.contactPhone || '',
          firstName: user?.firstName || complaintInfo.contactName?.split(' ')[0] || 'Unknown',
          lastName: user?.lastName || complaintInfo.contactName?.split(' ').slice(1).join(' ') || 'User'
        };
        
        console.log('🔑 Token and user info retrieved successfully'); // Debug log
        console.log('👤 User info:', userInfo); // Debug log
      } catch (tokenError) {
        console.error('❌ Token/User retrieval failed:', tokenError);
        throw new Error('Authentication failed. Please log in again.');
      }

      if (!token) {
        throw new Error('Authentication token not found. Please log in again.');
      }

      // Validate required fields
      if (!complaintInfo.requestType || !complaintInfo.serviceCategory) {
        throw new Error('Missing request type or service category');
      }

      // Enhanced submission data with minimal backend dependencies
      const submissionData = {
        // Core submission fields
        name: complaintInfo.contactName || userInfo.name || 'Anonymous User',
        type: complaintInfo.requestType === 'File Complaint' ? 'Complaint' : 'Request',
        category: complaintInfo.serviceCategory || 'General',
        description: complaintInfo.description || 'No description provided',
        status: 'pending',
        priority: 'medium',
        
        // Citizen information (direct fields to avoid user creation issues)
        citizenName: complaintInfo.contactName || userInfo.name || 'Anonymous User',
        citizenEmail: complaintInfo.contactEmail || userInfo.email || '',
        citizenPhone: complaintInfo.contactPhone || userInfo.phone || '',
        citizenContact: complaintInfo.contactPhone || userInfo.phone || '',
        location: complaintInfo.address || 'No address provided',
        
        // Simplified user data to minimize backend issues
        submittedBy: userInfo.clerkUserId || 'anonymous',
        submissionSource: 'ai-chatbot',
        
        // Detailed information in a nested object
        details: {
          description: complaintInfo.description || 'No description provided',
          address: complaintInfo.address || 'No address provided',
          contactName: complaintInfo.contactName || userInfo.name || 'Anonymous User',
          contactPhone: complaintInfo.contactPhone || userInfo.phone || '',
          contactEmail: complaintInfo.contactEmail || userInfo.email || '',
          accountNumber: complaintInfo.accountNumber || '',
          issueDate: complaintInfo.issueDate || '',
          preferredServiceDate: complaintInfo.preferredServiceDate || '',
          requestType: complaintInfo.requestType || 'Request',
          serviceCategory: complaintInfo.serviceCategory,
          
          // Additional metadata
          submissionTimestamp: new Date().toISOString(),
          userAgent: navigator.userAgent,
          submissionMethod: 'ai-chatbot-interface'
        }
      };

      console.log('📤 Submission data prepared:', submissionData); // Debug log

      // Show intermediate message to user
      addMessage({
        type: 'ai',
        content: `⏳ **Processing your ${complaintInfo.requestType?.toLowerCase() || 'request'}...**\n\nPlease wait while I submit your information to the system.`,
        isSystemMessage: false,
      });

      // Make the API call with enhanced error handling
      let response;
      try {
        response = await createSubmission(submissionData, token);
        console.log('✅ Submission API call successful:', response); // Debug log
      } catch (apiError) {
        console.error('❌ API call failed:', apiError);
        
        // Handle specific API errors with more context and actionable solutions
        if (apiError.message?.includes('Failed to create user record') || apiError.message?.includes('User account creation failed')) {
          // Try one more time with a simplified payload
          console.log('🔄 Attempting simplified submission...');
          try {
            const simplifiedData = {
              name: complaintInfo.contactName || 'Anonymous User',
              type: complaintInfo.requestType === 'File Complaint' ? 'Complaint' : 'Request',
              category: complaintInfo.serviceCategory || 'General',
              description: complaintInfo.description || 'No description provided',
              status: 'pending',
              priority: 'medium',
              citizenName: complaintInfo.contactName || 'Anonymous User',
              citizenEmail: complaintInfo.contactEmail || '',
              citizenPhone: complaintInfo.contactPhone || '',
              location: complaintInfo.address || 'No address provided'
            };
            
            response = await createSubmission(simplifiedData, token);
            console.log('✅ Simplified submission successful:', response);
          } catch (simplifiedError) {
            throw new Error(`**Backend Database Issue**\n\nThe system is experiencing database connectivity problems that prevent user account creation. This is a server-side issue that requires administrative attention.\n\n**What's happening:**\n• Database user creation is failing\n• Backend service configuration issues\n• Possible database connectivity problems\n\n**Immediate solutions:**\n1. **Contact System Administrator**: This requires backend attention\n2. **Try Alternative Method**: Submit via the regular complaint form if available\n3. **Save Your Information**: All details are preserved below for manual submission\n\n**Technical Details:**\nError: ${apiError.message}\nStatus: ${apiError.status || 'Unknown'}\nTimestamp: ${new Date().toISOString()}\n\n**Your data is completely safe** and preserved in this chat.`);
          }
        } else if (apiError.message?.includes('Request timeout')) {
          throw new Error('**Connection Timeout**\n\nThe request took too long to process. This usually indicates:\n\n• Slow internet connection\n• Server overload\n• Network interruption\n\n**Please try again** - your data is preserved in this chat.');
        } else if (apiError.message?.includes('Network connection failed')) {
          throw new Error('**Network Connection Failed**\n\nUnable to connect to the server. Please:\n\n• Check your internet connection\n• Try refreshing the page\n• Wait a moment and try again\n\nYour information is preserved in this chat.');
        } else if (apiError.message?.includes('Unauthorized') || apiError.status === 401) {
          throw new Error('**Session Expired**\n\nYour login session has expired. Please:\n\n• Refresh the page\n• Log in again\n• Resubmit your request\n\nYour information is preserved in this chat.');
        } else if (apiError.status === 404) {
          throw new Error('**Service Unavailable**\n\nThe backend service is not responding. This may be temporary:\n\n• Server maintenance in progress\n• Service deployment ongoing\n• System updates being applied\n\nPlease contact support or try again later.');
        } else if (apiError.status === 500) {
          throw new Error('**Server Error**\n\nThe server encountered an internal error. This needs immediate attention:\n\n• Backend service malfunction\n• Database connectivity issues\n• System configuration problems\n\n**Please contact support** and mention error code 500.');
        } else if (apiError.status === 429) {
          throw new Error('**Too Many Requests**\n\nYou\'ve made too many requests in a short time. Please:\n\n• Wait 1-2 minutes\n• Try submitting again\n• Avoid rapid repeated submissions\n\nYour information is preserved for resubmission.');
        } else {
          throw new Error(`**Submission Failed**\n\nError: ${apiError.message}\n\nPlease try again or contact support if the issue persists. Your information is preserved in this chat.`);
        }
      }

      if (!response || !response.data) {
        throw new Error('**Invalid Server Response**\n\nThe server returned an unexpected response format. This indicates:\n\n• Backend service configuration issues\n• API response format problems\n• Server-side processing errors\n\nPlease contact support or try again later.');
      }
      
      // Show success message
      const isRequest = complaintInfo.requestType === 'Service Request';
      
      let successMessage = `✅ **${isRequest ? 'Service Request' : 'Complaint'} Submitted Successfully!**\n\nYour ${complaintInfo.requestType.toLowerCase()} has been submitted and assigned tracking ID: **${response.data._id}**`;
      
      successMessage += `\n\n**Next Steps:**\n1. **Track Progress**: Visit the citizen request tracking page to monitor your ${isRequest ? 'request' : 'complaint'} status\n2. **Review Process**: An approver will review your ${isRequest ? 'request' : 'complaint'} within 24-48 hours\n3. **Updates**: You'll receive notifications about any status changes\n\n**${isRequest ? 'Request' : 'Complaint'} Details:**\n• **Type**: ${complaintInfo.requestType}\n• **Category**: ${complaintInfo.serviceCategory}\n• **Status**: Pending Review\n• **Tracking ID**: ${response.data._id}\n\nWould you like me to help you with anything else, or would you like to track your ${isRequest ? 'request' : 'complaint'}?`;
      
      addMessage({
        type: 'ai',
        content: successMessage,
        isSystemMessage: false,
      });

      // Move to submitted step
      setCurrentStep('submitted');
      
      // Clear form data after successful submission
      setComplaintData({});
      setUploadedDocuments({});
      
    } catch (error) {
      console.error('❌ Submission error:', error); // Debug log
      const isRequest = complaintInfo.requestType === 'Service Request';
      
      // Enhanced error message with specific guidance and preserved data
      let errorMessage = `❌ **Submission Failed**\n\n${error.message}\n\n**Your Information is Safe:**\n\nAll your information is preserved in this chat:\n\n• **Name**: ${complaintInfo.contactName}\n• **Issue**: ${complaintInfo.description}\n• **Address**: ${complaintInfo.address}\n• **Phone**: ${complaintInfo.contactPhone}\n• **Email**: ${complaintInfo.contactEmail}\n\n**To retry submission:**\n1. Address the issue mentioned above\n2. Click the submit button again\n3. Or type "submit" to try again\n\n**Need help?** Contact support with the error details above.`;
      
      addMessage({
        type: 'ai',
        content: errorMessage,
        isSystemMessage: false,
        isError: true,
      });

      // Return to ready-to-submit state so user can try again
      setCurrentStep('ready-to-submit');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Enhanced information collection with step-by-step logic and better validation
  const getNextRequiredInfo = (currentInfo) => {
    const requiredFields = [];
    
    // Check name first - required for government records - IMPROVED VALIDATION
    if (!currentInfo.contactName || currentInfo.contactName.trim().length < 2) {
      requiredFields.push({
        field: 'contactName',
        question: `👤 **Please provide your full name as per government records.**\n\nThis helps us process your ${currentInfo.requestType?.toLowerCase() || 'request'} correctly.`,
        priority: 1
      });
    }
    
    // Check description with better validation - ONLY if it's completely missing or too short
    if (!currentInfo.description || currentInfo.description.length < 5) {
      const isComplaint = currentInfo.requestType === 'File Complaint';
      requiredFields.push({
        field: 'description',
        question: isComplaint 
          ? `📝 **Please describe your complaint in detail.**\n\nWhat exactly is the problem? Please be specific and provide enough details about the issue.`
          : `📝 **Please describe your service request in detail.**\n\nWhat service do you need? Please be specific about what you want to apply for or request.`,
        priority: 2
      });
    }
    
    // Check address with better validation - ONLY if it's completely missing or too short
    if (!currentInfo.address || currentInfo.address.length < 8) {
      const isComplaint = currentInfo.requestType === 'File Complaint';
      requiredFields.push({
        field: 'address',
        question: isComplaint 
          ? `📍 **What is your service address?**\n\nPlease provide the complete address where the issue is occurring.`
          : `📍 **What is your service address?**\n\nPlease provide the complete address where you need the service to be provided or connected.`,
        priority: 3
      });
    }
    
    // Check phone number with validation - ONLY if missing
    if (!currentInfo.contactPhone || currentInfo.contactPhone.length < 10) {
      requiredFields.push({
        field: 'contactPhone',
        question: `📱 **What is your contact phone number?**\n\nPlease provide a valid phone number where we can reach you for updates.`,
        priority: 4
      });
    }
    
    // Check email with validation - ONLY if missing
    if (!currentInfo.contactEmail || !currentInfo.contactEmail.includes('@')) {
      requiredFields.push({
        field: 'contactEmail',
        question: `📧 **What is your email address?**\n\nPlease provide a valid email address for updates and notifications.`,
        priority: 5
      });
    }
    
    // Check account number for utility services - ONLY if required and missing
    // FIXED: Check for skip/new connection responses
    if (currentInfo.serviceCategory === 'Electricity' || currentInfo.serviceCategory === 'Water' || currentInfo.serviceCategory === 'Gas') {
      // Check if user has explicitly skipped account number
      const hasSkippedAccount = currentInfo.accountNumber && (
        currentInfo.accountNumber.toLowerCase().includes('skip') ||
        currentInfo.accountNumber.toLowerCase().includes('new connection') ||
        currentInfo.accountNumber.toLowerCase().includes('new') ||
        currentInfo.accountNumber === 'skip' ||
        currentInfo.accountNumber === 'new connection'
      );
      
      if (!currentInfo.accountNumber || (currentInfo.accountNumber.length < 6 && !hasSkippedAccount)) {
        
        // Generate category-specific account number guidance with real examples
        let accountGuidance = '';
        const isComplaint = currentInfo.requestType === 'File Complaint';
        
        if (currentInfo.serviceCategory === 'Electricity') {
          accountGuidance = isComplaint 
            ? 'You can find your electricity account number on your electricity bill:\n\n• **TNEB (Tamil Nadu)**: 12 digits like "041234567890"\n• **MSEB (Maharashtra)**: 12 digits like "123456789012"\n• **BESCOM (Bangalore)**: 9 digits like "123456789"\n• **CESC (Kolkata)**: 10 digits like "1234567890"\n• **BSES (Delhi)**: 10 digits like "9876543210"\n\nIt\'s usually printed at the top of your electricity bill.'
            : 'If you have an existing electricity connection, please provide your account number. For new connections, you can skip this step by typing "skip" or "new connection".';
        } else if (currentInfo.serviceCategory === 'Water') {
          accountGuidance = isComplaint 
            ? 'You can find your water connection number on your water bill or connection receipt:\n\n• **Chennai Metro Water**: 8-10 digits like "12345678"\n• **Mumbai BMC**: Consumer ID like "W123456789"\n• **Delhi Jal Board**: 10 digits like "1234567890"\n• **Bangalore BWSSB**: 9 digits like "123456789"\n• **Pune PMC**: 8 digits like "12345678"\n\nLook for "Consumer Number" or "Connection ID" on your water bill.'
            : 'If you have an existing water connection, please provide your connection number. For new water connections, you can skip this step by typing "skip" or "new connection".';
        } else if (currentInfo.serviceCategory === 'Gas') {
          accountGuidance = isComplaint 
            ? 'You can find your gas customer ID on your gas bill or cylinder booking slip:\n\n• **Indane Gas**: 17 digits like "12345678901234567"\n• **Bharat Gas**: 17 digits like "98765432109876543"\n• **HP Gas**: 17 digits like "11223344556677889"\n• **PNG/Piped Gas**: 10-12 digits like "1234567890"\n\nFor LPG, it\'s on your gas connection card or cylinder booking receipt.'
            : 'If you have an existing gas connection, please provide your customer ID. For new gas connections, you can skip this step by typing "skip" or "new connection".';
        }
        
        requiredFields.push({
          field: 'accountNumber',
          question: `🧾 **What is your ${currentInfo.serviceCategory} account number?**\n\n${accountGuidance}`,
          priority: 6 // Lower priority - account number is optional for many cases
        });
      }
    }
    
    // Check date with validation - ONLY for complaints, NOT for service requests
    if (currentInfo.requestType === 'File Complaint') {
      // Better validation for issue date - check if we have ANY valid time reference
      const hasValidIssueDate = currentInfo.issueDate && currentInfo.issueDate.trim().length >= 2;
      
      if (!hasValidIssueDate) {
        requiredFields.push({
          field: 'issueDate',
          question: `📅 **When did this issue start?**\n\nPlease tell us when the problem began (e.g., "today", "yesterday", "2 hours ago", "past 3 days").`,
          priority: 7
        });
      }
    }
    
    // For service requests, ask for preferred service date instead - ACCEPT ANY FORMAT
    if (currentInfo.requestType === 'Service Request') {
      const hasValidServiceDate = currentInfo.preferredServiceDate && currentInfo.preferredServiceDate.trim().length >= 2;
      
      if (!hasValidServiceDate) {
        requiredFields.push({
          field: 'preferredServiceDate',
          question: `📅 **When would you like the service to be provided?**\n\nPlease specify your preferred timing (e.g., "ASAP", "next week", "next month", "next year", "flexible").`,
          priority: 7
        });
      }
    }
    
    // Sort by priority and return ONLY the first missing field - ONE question at a time
    const sortedFields = requiredFields.sort((a, b) => a.priority - b.priority);
    
    // Return ONLY the first missing field to avoid overwhelming the user
    return sortedFields[0];
  };

  return (
    <div className="min-h-screen bg-background">
      <RoleBasedHeader
        userRole="citizen"
        userName="Citizen"
        onToggleSidebar={() => {}}
      />

      <div className="pt-16 pb-4 h-screen flex flex-col">
        {(selectedServiceCategory || selectedRequestType) && (
          <div className="bg-primary/5 border-b border-border px-4 py-3">
            <div className="max-w-4xl mx-auto">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-medium text-muted-foreground">
                      Topic:
                    </span>
                    <span className="text-sm font-semibold text-primary">
                      {selectedRequestType}
                    </span>
                  </div>
                  {selectedServiceCategory && (
                    <>
                      <span className="text-muted-foreground">•</span>
                      <span className="text-sm text-muted-foreground">
                        {selectedServiceCategory}
                      </span>
                    </>
                  )}
                </div>
                
                {/* Progress indicator */}
                <div className="flex items-center space-x-2">
                  <span className="text-xs text-muted-foreground">Progress:</span>
                  <div className="flex items-center space-x-1">
                    <div className={`w-2 h-2 rounded-full ${currentStep === 'greeting' ? 'bg-primary' : 'bg-muted'}`}></div>
                    <div className={`w-2 h-2 rounded-full ${currentStep === 'service-category' ? 'bg-primary' : 'bg-muted'}`}></div>
                    <div className={`w-2 h-2 rounded-full ${currentStep === 'conversation' ? 'bg-primary' : 'bg-muted'}`}></div>
                    <div className={`w-2 h-2 rounded-full ${currentStep === 'document-upload' ? 'bg-primary' : 'bg-muted'}`}></div>
                    <div className={`w-2 h-2 rounded-full ${currentStep === 'ready-to-submit' ? 'bg-primary' : 'bg-muted'}`}></div>
                  </div>
                  <span className="text-xs text-muted-foreground capitalize">
                    {currentStep.replace('-', ' ')}
                  </span>
                </div>
                <button
                  onClick={() => {
                    // Clear persisted state
                    localStorage.removeItem('aiChatbotState');
                    
                    // Reset component state
                    setCurrentStep('greeting');
                    setSelectedRequestType('');
                    setSelectedServiceCategory('');
                    setChatHistory([]);
                    setAskedFields(new Set()); // Reset asked fields
                    setMessages([
                      {
                        id: 'greeting-1',
                        type: 'ai',
                        content: "Hello! I'm your AI assistant for government services. I'm here to help you with complaints and service requests. How can I assist you today?",
                        timestamp: new Date(),
                        isSystemMessage: true,
                      },
                    ]);
                  }}
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  Start Over
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="flex-1 flex flex-col max-w-4xl mx-auto w-full px-4">
          {isRestoringChat && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-4 flex items-center">
              <div className="flex-shrink-0 mr-3">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              </div>
              <div className="text-sm text-green-800">
                <strong>Chat restored!</strong> Your previous conversation has been recovered.
              </div>
            </div>
          )}
          
          <div
            ref={chatContainerRef}
            className="flex-1 overflow-y-auto py-4 space-y-4"
          >
            <ChatHistory messages={messages} isTyping={isTyping} />
            {renderStepContent()}
            {isLoading && <LoadingIndicator />}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIChatbotInterface;