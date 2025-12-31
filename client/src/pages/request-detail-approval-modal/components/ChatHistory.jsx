import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const ChatHistory = ({ chatHistory = [] }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredHistory, setFilteredHistory] = useState(chatHistory);

  const handleSearch = (term) => {
    setSearchTerm(term);
    if (!term) {
      setFilteredHistory(chatHistory);
    } else {
      const filtered = chatHistory?.filter(message =>
        message?.content?.toLowerCase()?.includes(term?.toLowerCase())
      );
      setFilteredHistory(filtered);
    }
  };

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp)?.toLocaleString('en-IN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const getMessageIcon = (sender) => {
    if (sender === 'citizen') return 'User';
    if (sender === 'ai') return 'Bot';
    return 'MessageCircle';
  };

  const getMessageStyle = (sender) => {
    if (sender === 'citizen') {
      return 'bg-primary text-primary-foreground ml-12';
    } else if (sender === 'ai') {
      return 'bg-muted text-foreground mr-12';
    }
    return 'bg-card text-foreground';
  };

  const getAvatarStyle = (sender) => {
    if (sender === 'citizen') {
      return 'bg-primary text-primary-foreground';
    } else if (sender === 'ai') {
      return 'bg-secondary text-secondary-foreground';
    }
    return 'bg-muted text-muted-foreground';
  };

  if (!chatHistory || chatHistory?.length === 0) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <Icon name="MessageCircleX" size={48} className="text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">No Chat History</h3>
          <p className="text-muted-foreground">This request doesn't have any chat conversation history.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Search Header */}
      <div className="p-4 border-b border-border bg-card">
        <div className="flex items-center space-x-4">
          <div className="flex-1 relative">
            <Icon name="Search" size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search conversation..."
              value={searchTerm}
              onChange={(e) => handleSearch(e?.target?.value)}
              className="w-full pl-10 pr-4 py-2 border border-border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>
          <div className="text-sm text-muted-foreground">
            {filteredHistory?.length} of {chatHistory?.length} messages
          </div>
        </div>
      </div>
      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {filteredHistory?.map((message, index) => (
          <div key={index} className="flex items-start space-x-3">
            {/* Avatar */}
            <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${getAvatarStyle(message?.sender)}`}>
              <Icon name={getMessageIcon(message?.sender)} size={16} />
            </div>

            {/* Message Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2 mb-1">
                <span className="text-sm font-medium text-foreground">
                  {message?.sender === 'citizen' ? 'Citizen' : 
                   message?.sender === 'ai' ? 'GRAMIBOT' : message?.sender}
                </span>
                <span className="text-xs text-muted-foreground">
                  {formatTimestamp(message?.timestamp)}
                </span>
              </div>

              <div className={`rounded-lg p-3 ${getMessageStyle(message?.sender)}`}>
                <p className="text-sm whitespace-pre-wrap">{message?.content}</p>
                
                {/* Message Metadata */}
                {message?.metadata && (
                  <div className="mt-2 pt-2 border-t border-opacity-20 border-current">
                    <div className="flex flex-wrap gap-2">
                      {message?.metadata?.intent && (
                        <span className="text-xs px-2 py-1 bg-black bg-opacity-10 rounded">
                          Intent: {message?.metadata?.intent}
                        </span>
                      )}
                      {message?.metadata?.confidence && (
                        <span className="text-xs px-2 py-1 bg-black bg-opacity-10 rounded">
                          Confidence: {Math.round(message?.metadata?.confidence * 100)}%
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Attachments */}
                {message?.attachments && message?.attachments?.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {message?.attachments?.map((attachment, attachIndex) => (
                      <div key={attachIndex} className="flex items-center space-x-2 text-xs">
                        <Icon name="Paperclip" size={12} />
                        <span>{attachment?.name}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}

        {/* No Results */}
        {searchTerm && filteredHistory?.length === 0 && (
          <div className="text-center py-8">
            <Icon name="Search" size={32} className="text-muted-foreground mx-auto mb-2" />
            <p className="text-muted-foreground">No messages found matching "{searchTerm}"</p>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleSearch('')}
              className="mt-2"
            >
              Clear search
            </Button>
          </div>
        )}
      </div>
      {/* Chat Summary */}
      <div className="border-t border-border bg-muted/30 p-4">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-lg font-semibold text-foreground">
              {chatHistory?.filter(m => m?.sender === 'citizen')?.length}
            </p>
            <p className="text-xs text-muted-foreground">Citizen Messages</p>
          </div>
          <div>
            <p className="text-lg font-semibold text-foreground">
              {chatHistory?.filter(m => m?.sender === 'ai')?.length}
            </p>
            <p className="text-xs text-muted-foreground">AI Responses</p>
          </div>
          <div>
            <p className="text-lg font-semibold text-foreground">
              {Math.round((Date.now() - new Date(chatHistory[0]?.timestamp)) / (1000 * 60))}m
            </p>
            <p className="text-xs text-muted-foreground">Duration</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatHistory;