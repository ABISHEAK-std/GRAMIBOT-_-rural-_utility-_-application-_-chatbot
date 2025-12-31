import { generateContextualResponse } from './geminiService';

// AI service for description summarization and priority analysis
export const summarizeDescription = async (description, category, requestType) => {
  if (!description || description.length < 20) {
    return description; // Return as-is for very short descriptions
  }

  try {
    const prompt = `
You are an AI assistant for a government service system. Your task is to create a clear, concise summary of a citizen's request or complaint.

Original Description: "${description}"
Category: ${category}
Type: ${requestType}

Please provide a brief, professional summary (2-3 sentences max) that:
1. Captures the main issue or request
2. Includes key details like location, urgency, or specific problems
3. Uses clear, official language suitable for government records
4. Maintains all important factual information

Summary:`;

    const response = await generateContextualResponse(prompt, []);
    
    // Clean up the response
    let summary = response.replace(/^Summary:\s*/i, '').trim();
    
    // Ensure it's not too long (max 200 characters)
    if (summary.length > 200) {
      summary = summary.substring(0, 197) + '...';
    }
    
    // Fallback to original if summary is too short or failed
    if (summary.length < 10) {
      return description.length > 200 ? description.substring(0, 197) + '...' : description;
    }
    
    return summary;
    
  } catch (error) {
    console.error('Error summarizing description:', error);
    // Return truncated original description as fallback
    return description.length > 200 ? description.substring(0, 197) + '...' : description;
  }
};

// AI service for intelligent priority assignment
export const analyzePriorityWithGemini = async (description, category, requestType) => {
  if (!description) {
    return { priority: 'medium', confidence: 50, reasoning: 'No description provided' };
  }

  try {
    const prompt = `
You are an AI system for a government service platform that analyzes citizen requests and complaints to determine their priority level.

Analyze this submission and assign a priority level:

Description: "${description}"
Category: ${category}
Request Type: ${requestType}

Priority Levels:
- HIGH: Emergency situations, safety hazards, health risks, infrastructure failures affecting many people, urgent deadlines
- MEDIUM: Standard service requests, non-emergency repairs, routine complaints, document processing
- LOW: Minor issues, cosmetic problems, non-urgent improvements, information requests

Consider these factors:
1. Safety and health implications
2. Number of people affected
3. Urgency indicators in the text
4. Infrastructure criticality
5. Time-sensitive requirements

Respond in this exact JSON format:
{
  "priority": "high|medium|low",
  "confidence": 1-100,
  "reasoning": "Brief explanation for the priority assignment",
  "urgencyKeywords": ["keyword1", "keyword2"],
  "riskLevel": "critical|moderate|low"
}`;

    const response = await generateContextualResponse(prompt, []);
    
    try {
      // Extract JSON from response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const analysis = JSON.parse(jsonMatch[0]);
        
        // Validate the response
        if (analysis.priority && ['high', 'medium', 'low'].includes(analysis.priority)) {
          return {
            priority: analysis.priority,
            confidence: Math.min(Math.max(analysis.confidence || 75, 1), 100),
            reasoning: analysis.reasoning || 'AI-based priority analysis',
            urgencyKeywords: analysis.urgencyKeywords || [],
            riskLevel: analysis.riskLevel || 'moderate'
          };
        }
      }
    } catch (parseError) {
      console.error('Error parsing AI priority response:', parseError);
    }
    
    // Fallback to rule-based analysis if AI response is invalid
    return fallbackPriorityAnalysis(description, category, requestType);
    
  } catch (error) {
    console.error('Error analyzing priority with Gemini:', error);
    return fallbackPriorityAnalysis(description, category, requestType);
  }
};

// Fallback rule-based priority analysis
const fallbackPriorityAnalysis = (description, category, requestType) => {
  const lowerDesc = description.toLowerCase();
  
  // High priority indicators
  const highPriorityKeywords = [
    'emergency', 'urgent', 'critical', 'danger', 'safety', 'fire', 'flood',
    'explosion', 'gas leak', 'no water', 'no electricity', 'no power',
    'contaminated', 'poisoned', 'health risk', 'hospital', 'medical'
  ];
  
  // Low priority indicators  
  const lowPriorityKeywords = [
    'minor', 'small', 'cosmetic', 'improvement', 'when possible',
    'not urgent', 'eventually', 'future', 'convenience'
  ];
  
  const hasHighPriority = highPriorityKeywords.some(keyword => lowerDesc.includes(keyword));
  const hasLowPriority = lowPriorityKeywords.some(keyword => lowerDesc.includes(keyword));
  
  if (hasHighPriority) {
    return {
      priority: 'high',
      confidence: 80,
      reasoning: 'Emergency keywords detected',
      urgencyKeywords: highPriorityKeywords.filter(k => lowerDesc.includes(k)),
      riskLevel: 'critical'
    };
  } else if (hasLowPriority) {
    return {
      priority: 'low', 
      confidence: 70,
      reasoning: 'Non-urgent indicators found',
      urgencyKeywords: [],
      riskLevel: 'low'
    };
  } else {
    return {
      priority: 'medium',
      confidence: 60,
      reasoning: 'Standard priority assignment',
      urgencyKeywords: [],
      riskLevel: 'moderate'
    };
  }
};

// Batch process descriptions and priorities
export const batchProcessSubmissions = async (submissions) => {
  const processed = [];
  
  for (const submission of submissions) {
    try {
      const description = submission.details?.description || submission.description || '';
      const category = submission.category || '';
      const requestType = submission.type === 'Complaint' ? 'File Complaint' : 'Service Request';
      
      // Summarize description
      const summarizedDescription = await summarizeDescription(description, category, requestType);
      
      // Analyze priority
      const priorityAnalysis = await analyzePriorityWithGemini(description, category, requestType);
      
      processed.push({
        ...submission,
        details: {
          ...submission.details,
          description: summarizedDescription,
          originalDescription: description, // Keep original for reference
          aiPriorityAnalysis: priorityAnalysis
        },
        priority: priorityAnalysis.priority,
        aiPriority: priorityAnalysis.priority,
        aiConfidence: priorityAnalysis.confidence,
        aiReasoning: priorityAnalysis.reasoning
      });
      
      // Add small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 100));
      
    } catch (error) {
      console.error('Error processing submission:', error);
      // Return original submission if processing fails
      processed.push(submission);
    }
  }
  
  return processed;
};

export default {
  summarizeDescription,
  analyzePriorityWithGemini,
  batchProcessSubmissions
};
