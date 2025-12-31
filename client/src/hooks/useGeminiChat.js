import { useState, useCallback, useRef } from 'react';
import { chatWithHistory, generateContextualResponse, streamText } from '../services/geminiService';

/**
 * Custom hook for managing Gemini AI chat interactions
 * @param {Object} config - Configuration object
 * @returns {Object} Chat methods and state
 */
export const useGeminiChat = (config = {}) => {
  const [messages, setMessages] = useState(config?.initialMessages || []);
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);
  const [error, setError] = useState(null);
  const [isStreaming, setIsStreaming] = useState(false);
  
  const abortControllerRef = useRef(null);

  const addMessage = useCallback((message) => {
    const newMessage = {
      id: `msg-${Date.now()}-${Math.random()}`,
      timestamp: new Date(),
      ...message
    };
    setMessages(prev => [...prev, newMessage]);
    return newMessage?.id;
  }, []);

  const updateMessage = useCallback((messageId, updates) => {
    setMessages(prev => 
      prev?.map(msg => 
        msg?.id === messageId ? { ...msg, ...updates } : msg
      )
    );
  }, []);

  const sendMessage = useCallback(async (messageText, options = {}) => {
    if (!messageText?.trim()) return;

    setError(null);
    
    // Add user message
    const userMessageId = addMessage({
      type: 'user',
      content: messageText,
      attachments: options?.attachments || []
    });

    setIsLoading(true);
    setIsTyping(true);

    try {
      let aiResponse;
      
      if (chatHistory?.length > 0 && options?.useHistory !== false) {
        // Use chat with history for context-aware responses
        const result = await chatWithHistory(
          messageText,
          chatHistory,
          options?.systemInstruction || config?.systemInstruction
        );
        
        aiResponse = result?.response;
        setChatHistory(result?.updatedHistory);
      } else {
        // Use contextual response for initial interactions
        aiResponse = await generateContextualResponse(
          messageText,
          options?.serviceCategory || config?.serviceCategory,
          options?.requestType || config?.requestType
        );
        
        // Initialize chat history
        setChatHistory([
          { role: 'user', parts: [{ text: messageText }] },
          { role: 'model', parts: [{ text: aiResponse }] }
        ]);
      }

      setIsLoading(false);
      setIsTyping(false);

      // Add AI response
      addMessage({
        type: 'ai',
        content: aiResponse,
        isSystemMessage: false
      });

    } catch (err) {
      console.error('Error sending message:', err);
      setError(err?.message || 'Failed to send message');
      setIsLoading(false);
      setIsTyping(false);

      // Add error message
      addMessage({
        type: 'ai',
        content: 'I apologize, but I\'m experiencing some technical difficulties. Please try again or contact support if the issue persists.',
        isSystemMessage: false,
        isError: true
      });
    }
  }, [chatHistory, addMessage, config]);

  const sendStreamingMessage = useCallback(async (messageText, options = {}) => {
    if (!messageText?.trim()) return;

    setError(null);
    
    // Add user message
    addMessage({
      type: 'user',
      content: messageText,
      attachments: options?.attachments || []
    });

    setIsStreaming(true);
    setIsTyping(true);

    // Create AI message for streaming
    const aiMessageId = addMessage({
      type: 'ai',
      content: '',
      isSystemMessage: false,
      isStreaming: true
    });

    let streamedContent = '';

    try {
      const context = options?.context || `Service: ${options?.serviceCategory}, Type: ${options?.requestType}`;
      
      await streamText(
        messageText,
        context,
        (chunk) => {
          streamedContent += chunk;
          updateMessage(aiMessageId, { 
            content: streamedContent,
            isStreaming: true 
          });
        }
      );

      // Finalize the streamed message
      setIsStreaming(false);
      setIsTyping(false);
      updateMessage(aiMessageId, { isStreaming: false });

    } catch (err) {
      console.error('Error streaming message:', err);
      setError(err?.message || 'Failed to stream message');
      setIsStreaming(false);
      setIsTyping(false);

      updateMessage(aiMessageId, {
        content: 'I apologize for the technical difficulty. Please try again.',
        isStreaming: false,
        isError: true
      });
    }
  }, [addMessage, updateMessage]);

  const clearMessages = useCallback(() => {
    setMessages(config?.initialMessages || []);
    setChatHistory([]);
    setError(null);
  }, [config?.initialMessages]);

  const stopStreaming = useCallback(() => {
    if (abortControllerRef?.current) {
      abortControllerRef?.current?.abort();
    }
    setIsStreaming(false);
    setIsTyping(false);
  }, []);

  const retryLastMessage = useCallback(() => {
    if (messages?.length >= 2) {
      const lastUserMessage = messages?.slice()?.reverse()?.find(msg => msg?.type === 'user');
      
      if (lastUserMessage) {
        // Remove last AI message if it was an error
        setMessages(prev => 
          prev?.filter((msg, index) => 
            !(index === prev?.length - 1 && msg?.type === 'ai' && msg?.isError)
          )
        );
        
        // Retry the message
        sendMessage(lastUserMessage?.content);
      }
    }
  }, [messages, sendMessage]);

  return {
    // State
    messages,
    isLoading,
    isTyping,
    isStreaming,
    error,
    chatHistory,
    
    // Methods
    sendMessage,
    sendStreamingMessage,
    addMessage,
    updateMessage,
    clearMessages,
    stopStreaming,
    retryLastMessage,
    
    // Utilities
    hasMessages: messages?.length > 0,
    canRetry: error !== null && messages?.length > 0
  };
};

export default useGeminiChat;