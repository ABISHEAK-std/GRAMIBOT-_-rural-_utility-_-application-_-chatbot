import React from 'react';

/**
 * Formats AI response text with basic markdown-like formatting
 * Specifically handles:
 * - **bold text** -> <strong>bold text</strong>
 * - Numbered lists (1., 2., etc.) -> proper list formatting
 * - Emojis and line breaks
 */
export const formatMessage = (content) => {
  if (!content || typeof content !== 'string') {
    return content;
  }

  // Split content into lines for processing
  const lines = content.split('\n').filter(line => line.trim());
  
  const formattedElements = [];
  let listItems = [];
  let isInList = false;

  lines.forEach((line, index) => {
    const trimmedLine = line.trim();
    
    // Check if this line is a numbered list item
    const listMatch = trimmedLine.match(/^(\d+)\.\s*(.+)$/);
    
    if (listMatch) {
      // This is a list item
      const [, number, text] = listMatch;
      isInList = true;
      
      listItems.push({
        number: parseInt(number),
        text: formatInlineText(text)
      });
    } else {
      // Not a list item - flush any pending list and add this as regular text
      if (isInList && listItems.length > 0) {
        formattedElements.push(createOrderedList(listItems));
        listItems = [];
        isInList = false;
      }
      
      if (trimmedLine) {
        formattedElements.push(
          <p key={index} className="mb-2 last:mb-0">
            {formatInlineText(trimmedLine)}
          </p>
        );
      }
    }
  });

  // Flush any remaining list items
  if (isInList && listItems.length > 0) {
    formattedElements.push(createOrderedList(listItems));
  }

  return (
    <div className="formatted-message">
      {formattedElements}
    </div>
  );
};

/**
 * Formats inline text elements like bold formatting
 */
const formatInlineText = (text) => {
  if (!text) return text;

  // Handle **bold** text
  const boldRegex = /\*\*(.*?)\*\*/g;
  const parts = [];
  let lastIndex = 0;
  let match;

  while ((match = boldRegex.exec(text)) !== null) {
    // Add text before the bold part
    if (match.index > lastIndex) {
      parts.push(text.substring(lastIndex, match.index));
    }
    
    // Add the bold part
    parts.push(
      <strong key={`bold-${match.index}`} className="font-semibold text-foreground">
        {match[1]}
      </strong>
    );
    
    lastIndex = match.index + match[0].length;
  }

  // Add remaining text
  if (lastIndex < text.length) {
    parts.push(text.substring(lastIndex));
  }

  return parts.length > 1 ? parts : text;
};

/**
 * Creates a properly formatted ordered list
 */
const createOrderedList = (listItems) => {
  return (
    <ol key={`list-${listItems[0]?.number}`} className="space-y-3 mb-4">
      {listItems.map((item, index) => (
        <li key={index} className="flex items-start space-x-3">
          <span className="flex-shrink-0 w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs font-medium">
            {item.number}
          </span>
          <div className="flex-1 pt-0.5">
            {item.text}
          </div>
        </li>
      ))}
    </ol>
  );
};

/**
 * Fallback function for simple text formatting if React rendering is not available
 */
export const formatMessageSimple = (content) => {
  if (!content || typeof content !== 'string') {
    return content;
  }

  return content
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') // Bold text
    .replace(/\n/g, '<br>'); // Line breaks
};
