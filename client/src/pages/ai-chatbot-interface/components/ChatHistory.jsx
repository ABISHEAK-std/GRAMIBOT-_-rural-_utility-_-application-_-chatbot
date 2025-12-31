import React from 'react';
import Icon from '../../../components/AppIcon';
import { cn } from '../../../utils/cn';
import { formatMessage } from '../../../utils/formatMessage.jsx';

const ChatHistory = ({ messages = [], isTyping = false }) => {
  const formatTime = (timestamp) => {
    return new Date(timestamp)?.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const MessageBubble = ({ message }) => {
    const isUser = message?.type === 'user';
    
    return (
      <div className={cn(
        "flex w-full",
        isUser ? "justify-end" : "justify-start"
      )}>
        <div className={cn(
          "flex max-w-[80%] sm:max-w-[70%]",
          isUser ? "flex-row-reverse" : "flex-row"
        )}>
          {/* Avatar */}
          <div className={cn(
            "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center",
            isUser 
              ? "bg-primary ml-2" :"bg-secondary mr-2"
          )}>
            <Icon 
              name={isUser ? "User" : "Bot"} 
              size={16} 
              color="white"
            />
          </div>

          {/* Message Content */}
          <div className={cn(
            "flex flex-col",
            isUser ? "items-end" : "items-start"
          )}>
            <div className={cn(
              "rounded-lg px-4 py-3 text-sm break-words",
              isUser 
                ? "bg-primary text-primary-foreground rounded-br-sm" 
                : "bg-card border border-border text-card-foreground rounded-bl-sm shadow-sm"
            )}>
              {isUser ? message?.content : formatMessage(message?.content)}
              
              {/* Attachments */}
              {message?.attachments && message?.attachments?.length > 0 && (
                <div className="mt-2 space-y-2">
                  {message?.attachments?.map((attachment, index) => (
                    <div 
                      key={index}
                      className={cn(
                        "flex items-center space-x-2 p-2 rounded border",
                        isUser 
                          ? "bg-primary-foreground/10 border-primary-foreground/20" 
                          : "bg-muted border-border"
                      )}
                    >
                      <Icon 
                        name={getFileIcon(attachment?.type)} 
                        size={14}
                        className={isUser ? "text-primary-foreground" : "text-muted-foreground"}
                      />
                      <span className={cn(
                        "text-xs truncate",
                        isUser ? "text-primary-foreground" : "text-muted-foreground"
                      )}>
                        {attachment?.name}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Timestamp */}
            <span className={cn(
              "text-xs text-muted-foreground mt-1 px-1",
              isUser ? "text-right" : "text-left"
            )}>
              {formatTime(message?.timestamp)}
              {message?.isSystemMessage && !isUser && (
                <span className="ml-1 inline-flex items-center">
                  <Icon name="Shield" size={10} className="text-primary" />
                </span>
              )}
            </span>
          </div>
        </div>
      </div>
    );
  };

  const TypingIndicator = () => (
    <div className="flex justify-start">
      <div className="flex max-w-[80%] sm:max-w-[70%]">
        {/* AI Avatar */}
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-secondary mr-2 flex items-center justify-center">
          <Icon name="Bot" size={16} color="white" />
        </div>

        {/* Typing Animation */}
        <div className="flex flex-col items-start">
          <div className="bg-card border border-border text-card-foreground rounded-lg rounded-bl-sm px-4 py-3 shadow-sm">
            <div className="flex space-x-1">
              <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
              <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            </div>
          </div>
          <span className="text-xs text-muted-foreground mt-1 px-1">
            AI is typing...
          </span>
        </div>
      </div>
    </div>
  );

  const getFileIcon = (fileType) => {
    if (fileType?.includes('image')) return 'Image';
    if (fileType?.includes('pdf')) return 'FileText';
    if (fileType?.includes('document')) return 'FileText';
    return 'Paperclip';
  };

  if (!messages?.length && !isTyping) {
    return (
      <div className="flex-1 flex items-center justify-center text-center p-8">
        <div className="space-y-3">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto">
            <Icon name="MessageCircle" size={32} className="text-muted-foreground" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-medium text-foreground">Start a conversation</h3>
            <p className="text-sm text-muted-foreground max-w-sm">
              Begin by selecting the type of request or complaint you'd like to submit
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {messages?.map((message) => (
        <MessageBubble key={message?.id} message={message} />
      ))}
      {isTyping && <TypingIndicator />}
    </div>
  );
};

export default ChatHistory;