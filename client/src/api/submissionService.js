const API_URL = 'http://localhost:5000/api/submissions';
const CHAT_API_URL = 'http://localhost:5000/api/chat';

// Update API base URL to handle browser environment properly
const API_BASE_URL = import.meta.env?.VITE_API_URL || 
                     (typeof window !== 'undefined' && window.location.hostname === 'localhost' 
                       ? 'http://localhost:5000/api' 
                       : '/api');

import { summarizeDescription, analyzePriorityWithGemini } from '../services/aiDescriptionService';

// Function to get all submissions
export async function fetchSubmissions(token) {
  try {
    console.log('Fetching submissions with token:', token ? 'Token present' : 'No token');
    const response = await fetch('http://localhost:5000/api/submissions', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      console.error('Fetch submissions failed:', response.status, response.statusText);
      
      // Handle different error statuses
      if (response.status === 401) {
        throw new Error('Authentication failed. Please log in again.');
      } else if (response.status === 403) {
        throw new Error('Access denied. You do not have permission to view submissions.');
      } else if (response.status === 404) {
        throw new Error('Submissions endpoint not found.');
      } else if (response.status === 500) {
        throw new Error('Server error. Please try again later.');
      } else {
        throw new Error(`Failed to fetch submissions: ${response.status} ${response.statusText}`);
      }
    }
    
    const data = await response.json();
    console.log('Submissions fetched successfully:', data?.data?.length || 0, 'items');
    
    // Ensure the response has the expected structure
    if (!data || !Array.isArray(data.data)) {
      console.warn('Unexpected response structure, returning empty array');
      return { data: [] };
    }
    
    return data;
  } catch (error) {
    console.error('Error in fetchSubmissions:', error);
    
    // If it's a network error, provide a specific message
    if (error.message.includes('Failed to fetch') || error.name === 'TypeError') {
      throw new Error('Network error. Please check your internet connection and try again.');
    }
    
    throw error;
  }
}

// Export getSubmissions as an alias for fetchSubmissions
export const getSubmissions = fetchSubmissions;

// Fallback function to create submission without user creation
export const createSubmissionDirect = async (submissionData, token) => {
  try {
    console.log('📤 API: Creating DIRECT submission (bypassing user creation):', submissionData);
    
    // Simplified submission data that doesn't require user record creation
    const directSubmissionData = {
      name: submissionData.name,
      type: submissionData.type,
      category: submissionData.category,
      description: submissionData.description,
      status: 'pending',
      priority: 'medium',
      // Include all citizen data directly without requiring user creation
      citizenName: submissionData.name,
      citizenEmail: submissionData.citizenEmail || '',
      citizenPhone: submissionData.citizenPhone || '',
      citizenContact: submissionData.citizenPhone || '',
      location: submissionData.details?.address || '',
      // Skip user creation fields that are causing issues
      details: {
        ...submissionData.details,
        submissionMethod: 'direct',
        timestamp: new Date().toISOString()
      }
    };

    const response = await fetch(`${API_BASE_URL}/submissions/direct`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(directSubmissionData),
    });

    if (!response.ok) {
      throw new Error(`Direct submission failed: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('❌ Direct submission failed:', error);
    throw error;
  }
};

// Function to create a new submission with retry logic and fallback
export const createSubmission = async (submissionData, token, retryCount = 0) => {
  const maxRetries = 2; // Reduced retries, then try fallback
  
  try {
    console.log('📤 API: Creating submission with data:', submissionData);
    console.log('🔑 API: Using token:', token ? 'Token present' : 'No token');
    console.log('🔄 API: Retry attempt:', retryCount);

    if (!token) {
      throw new Error('Authentication token is required');
    }

    // Validate required fields before sending
    if (!submissionData.name || !submissionData.description) {
      throw new Error('Missing required fields: name and description are required');
    }

    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    };

    console.log('📤 API: Request headers:', headers);

    // Add timeout to prevent hanging requests
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

    const response = await fetch(`${API_BASE_URL}/submissions`, {
      method: 'POST',
      headers,
      body: JSON.stringify(submissionData),
      signal: controller.signal
    });

    clearTimeout(timeoutId);
    console.log('📡 API: Response status:', response.status);

    if (!response.ok) {
      let errorMessage = 'Submission failed';
      let shouldRetry = false;
      let shouldTryFallback = false;
      
      try {
        const errorData = await response.json();
        console.error('❌ API: Error response data:', errorData);
        
        if (response.status === 500) {
          if (errorData.message?.includes('Failed to create user record')) {
            errorMessage = 'User account creation failed. Trying alternative method...';
            shouldTryFallback = retryCount >= maxRetries; // Try fallback after retries
            shouldRetry = retryCount < maxRetries;
          } else {
            errorMessage = 'Server error. Please try again later.';
            shouldRetry = retryCount < maxRetries;
          }
        } else if (response.status === 401) {
          errorMessage = 'Authentication failed. Please log in again.';
        } else if (response.status === 404) {
          errorMessage = 'Service not available. Please contact support.';
        } else if (response.status === 429) {
          errorMessage = 'Too many requests. Please wait a moment and try again.';
          shouldRetry = retryCount < maxRetries;
        } else if (errorData.message) {
          errorMessage = errorData.message;
        } else {
          errorMessage = `HTTP ${response.status}: ${response.statusText}`;
        }
      } catch (parseError) {
        console.error('❌ API: Failed to parse error response:', parseError);
        if (response.status === 500) {
          errorMessage = 'Server error. Please try again later.';
          shouldRetry = retryCount < maxRetries;
          shouldTryFallback = retryCount >= maxRetries;
        } else {
          errorMessage = `HTTP ${response.status}: ${response.statusText}`;
        }
      }
      
      // Try fallback direct submission for user creation issues
      if (shouldTryFallback) {
        console.log('🔄 API: Attempting fallback direct submission...');
        try {
          return await createSubmissionDirect(submissionData, token);
        } catch (fallbackError) {
          console.error('❌ Fallback submission also failed:', fallbackError);
          // Continue to throw original error
        }
      }
      
      // Retry logic for certain errors
      if (shouldRetry) {
        console.log(`🔄 API: Retrying request (attempt ${retryCount + 1}/${maxRetries})`);
        await new Promise(resolve => setTimeout(resolve, (retryCount + 1) * 1000)); // Exponential backoff
        return createSubmission(submissionData, token, retryCount + 1);
      }
      
      const error = new Error(errorMessage);
      error.status = response.status;
      throw error;
    }

    const responseData = await response.json();
    console.log('✅ API: Submission successful:', responseData);
    
    // Validate response structure
    if (!responseData || !responseData.data) {
      throw new Error('Invalid response format from server');
    }
    
    return responseData;

  } catch (error) {
    console.error('❌ API: Submission failed:', error);
    
    // Handle network errors
    if (error.name === 'AbortError') {
      throw new Error('Request timeout. Please check your connection and try again.');
    } else if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error('Network connection failed. Please check your internet connection.');
    }
    
    // Retry for network errors or try fallback
    if ((error.name === 'TypeError' || error.name === 'AbortError') && retryCount < maxRetries) {
      console.log(`🔄 API: Retrying after network error (attempt ${retryCount + 1}/${maxRetries})`);
      await new Promise(resolve => setTimeout(resolve, (retryCount + 1) * 2000)); // Longer delay for network issues
      return createSubmission(submissionData, token, retryCount + 1);
    } else if (retryCount >= maxRetries) {
      // Try fallback as last resort
      console.log('🔄 API: Trying fallback direct submission as last resort...');
      try {
        return await createSubmissionDirect(submissionData, token);
      } catch (fallbackError) {
        console.error('❌ All submission methods failed:', fallbackError);
      }
    }
    
    throw error;
  }
};

// Function to update a submission
export const updateSubmission = async (id, data, token) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(data)
  });
  if (!response.ok) {
    throw new Error('Failed to update submission');
  }
  return response.json();
};

// Function to send a message to the chat API
export const sendChatMessage = async (message, history, token) => {
  const response = await fetch(CHAT_API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ message, history })
  });

  if (!response.ok) {
    throw new Error('Failed to get chat response');
  }

  return response.json();
};