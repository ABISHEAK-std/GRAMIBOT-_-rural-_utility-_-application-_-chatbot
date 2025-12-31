import React, { useState, useRef } from 'react';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Icon from '../../../components/AppIcon';
import { cn } from '../../../utils/cn';

const MessageInput = ({ 
  value, 
  onChange, 
  onSend, 
  disabled = false, 
  placeholder = "Type your message..." 
}) => {
  const [attachments, setAttachments] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleSend = () => {
    if ((value?.trim() || attachments?.length > 0) && !disabled) {
      onSend(value, attachments);
      setAttachments([]);
    }
  };

  const handleKeyPress = (e) => {
    if (e?.key === 'Enter' && !e?.shiftKey) {
      e?.preventDefault();
      handleSend();
    }
  };

  const handleFileUpload = async (event) => {
    const files = Array.from(event?.target?.files);
    if (files?.length === 0) return;

    setIsUploading(true);

    // Simulate file upload process
    const newAttachments = files?.map(file => ({
      id: `attachment-${Date.now()}-${Math.random()}`,
      name: file?.name,
      size: file?.size,
      type: file?.type,
      url: URL.createObjectURL(file), // In real app, this would be uploaded to server
      uploadProgress: 100
    }));

    // Simulate upload delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    setAttachments(prev => [...prev, ...newAttachments]);
    setIsUploading(false);
    
    // Clear file input
    if (fileInputRef?.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeAttachment = (attachmentId) => {
    setAttachments(prev => prev?.filter(att => att?.id !== attachmentId));
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i))?.toFixed(2)) + ' ' + sizes?.[i];
  };

  const getFileIcon = (fileType) => {
    if (fileType?.includes('image')) return 'Image';
    if (fileType?.includes('pdf')) return 'FileText';
    if (fileType?.includes('document')) return 'FileText';
    if (fileType?.includes('video')) return 'Video';
    return 'Paperclip';
  };

  return (
    <div className="space-y-3">
      {/* Attachments Preview */}
      {attachments?.length > 0 && (
        <div className="flex flex-wrap gap-2 p-3 bg-muted/50 rounded-lg border border-border">
          {attachments?.map((attachment) => (
            <div 
              key={attachment?.id}
              className="flex items-center space-x-2 bg-background rounded-lg border border-border px-3 py-2"
            >
              <Icon 
                name={getFileIcon(attachment?.type)} 
                size={16} 
                className="text-muted-foreground flex-shrink-0" 
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {attachment?.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatFileSize(attachment?.size)}
                </p>
              </div>
              <button
                onClick={() => removeAttachment(attachment?.id)}
                className="text-muted-foreground hover:text-foreground transition-colors p-1"
                type="button"
              >
                <Icon name="X" size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
      {/* Input Area */}
      <div className="flex space-x-3">
        {/* File Upload Button */}
        <div className="flex-shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif,.mp4,.mov"
            onChange={handleFileUpload}
            className="hidden"
          />
          <Button
            variant="outline"
            size="icon"
            onClick={() => fileInputRef?.current?.click()}
            disabled={disabled || isUploading}
            loading={isUploading}
            className="h-10 w-10"
          >
            <Icon name="Paperclip" size={16} />
          </Button>
        </div>

        {/* Text Input */}
        <div className="flex-1">
          <textarea
            value={value}
            onChange={(e) => onChange(e?.target?.value)}
            onKeyPress={handleKeyPress}
            placeholder={placeholder}
            disabled={disabled}
            rows={1}
            className={cn(
              "min-h-[40px] max-h-32 w-full resize-none rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
              "transition-all duration-200 ease-in-out"
            )}
            style={{
              height: 'auto',
              overflowY: value?.split('\n')?.length > 3 ? 'scroll' : 'hidden'
            }}
            onInput={(e) => {
              e.target.style.height = 'auto';
              e.target.style.height = Math.min(e?.target?.scrollHeight, 128) + 'px';
            }}
          />
        </div>

        {/* Send Button */}
        <div className="flex-shrink-0">
          <Button
            onClick={handleSend}
            disabled={disabled || (!value?.trim() && attachments?.length === 0)}
            size="icon"
            className="h-10 w-10"
          >
            <Icon name="Send" size={16} />
          </Button>
        </div>
      </div>
      {/* Input Help Text */}
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>Press Enter to send, Shift+Enter for new line</span>
        <span>Max 5MB per file • PDF, DOC, Images supported</span>
      </div>
    </div>
  );
};

export default MessageInput;