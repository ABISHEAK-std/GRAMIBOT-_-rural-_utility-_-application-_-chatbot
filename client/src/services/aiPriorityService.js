// AI service for automatic priority tagging of requests and complaints

export const analyzePriority = (description, category, requestType) => {
  if (!description || typeof description !== 'string') {
    return 'medium'; // Default priority
  }

  const lowerDesc = description.toLowerCase();
  
  // High priority keywords and phrases
  const highPriorityIndicators = [
    // Emergency situations
    'emergency', 'urgent', 'critical', 'immediate', 'asap', 'immediately',
    'danger', 'dangerous', 'hazardous', 'life threatening', 'safety',
    
    // Water emergencies
    'flooding', 'flood', 'burst pipe', 'water leak', 'no water', 'contaminated water',
    'sewage overflow', 'toxic', 'poisoned', 'dirty water', 'major leak',
    
    // Electricity emergencies
    'power outage', 'no electricity', 'electrical fire', 'sparks', 'burning smell',
    'short circuit', 'electrocution', 'live wire', 'transformer explosion',
    'complete blackout', 'entire area', 'multiple buildings',
    
    // Gas emergencies
    'gas leak', 'smell gas', 'explosion', 'fire hazard', 'carbon monoxide',
    'no gas supply', 'gas cylinder leak', 'burning smell',
    
    // Health and safety
    'hospital', 'medical emergency', 'pregnant', 'elderly', 'children',
    'disease', 'illness', 'infection', 'outbreak',
    
    // Infrastructure failures
    'collapsed', 'broken', 'damaged', 'destroyed', 'failure',
    'not working', 'completely stopped', 'total failure',
    
    // Time indicators
    'for days', 'for weeks', 'for months', 'since yesterday', 'since morning',
    'hours ago', 'long time', 'many days'
  ];

  // Low priority keywords and phrases
  const lowPriorityIndicators = [
    // Minor issues
    'small', 'minor', 'little', 'slight', 'tiny', 'occasional',
    'sometimes', 'intermittent', 'when possible', 'not urgent',
    'convenience', 'improvement', 'upgrade', 'enhancement',
    
    // Routine requests
    'application', 'form', 'certificate', 'document', 'paperwork',
    'registration', 'renewal', 'update', 'change', 'modify',
    
    // Non-critical maintenance
    'cleaning', 'painting', 'maintenance', 'routine', 'regular',
    'scheduled', 'planned', 'future', 'eventually', 'later',
    
    // Aesthetic issues
    'appearance', 'looks', 'cosmetic', 'aesthetic', 'beauty',
    'decoration', 'color', 'paint', 'polish'
  ];

  // Medium priority indicators (moderate urgency)
  const mediumPriorityIndicators = [
    'problem', 'issue', 'trouble', 'difficulty', 'concern',
    'repair', 'fix', 'replace', 'service', 'maintenance',
    'slow', 'poor', 'bad', 'inadequate', 'insufficient',
    'disruption', 'inconvenience', 'affecting', 'impact'
  ];

  // Calculate priority scores
  let highScore = 0;
  let mediumScore = 0;
  let lowScore = 0;

  // Check for high priority indicators
  highPriorityIndicators.forEach(indicator => {
    if (lowerDesc.includes(indicator)) {
      highScore += getIndicatorWeight(indicator);
    }
  });

  // Check for medium priority indicators
  mediumPriorityIndicators.forEach(indicator => {
    if (lowerDesc.includes(indicator)) {
      mediumScore += 1;
    }
  });

  // Check for low priority indicators
  lowPriorityIndicators.forEach(indicator => {
    if (lowerDesc.includes(indicator)) {
      lowScore += 1;
    }
  });

  // Category-specific adjustments
  const categoryMultiplier = getCategoryMultiplier(category, requestType);
  highScore *= categoryMultiplier.high;
  mediumScore *= categoryMultiplier.medium;

  // Length and detail analysis
  const lengthScore = analyzeDescriptionLength(description);
  
  // Time-based urgency analysis
  const timeScore = analyzeTimeUrgency(lowerDesc);
  
  // Final priority calculation
  const totalHighScore = highScore + timeScore;
  const totalMediumScore = mediumScore + lengthScore;
  
  // Decision logic
  if (totalHighScore >= 3 || hasEmergencyPatterns(lowerDesc)) {
    return 'high';
  } else if (lowScore >= 3 && totalHighScore === 0) {
    return 'low';
  } else if (totalHighScore >= 1) {
    return 'high';
  } else if (totalMediumScore >= 2) {
    return 'medium';
  } else if (lowScore > mediumScore && lowScore > highScore) {
    return 'low';
  } else {
    return 'medium'; // Default
  }
};

// Helper function to assign weights to different indicators
const getIndicatorWeight = (indicator) => {
  const highWeightIndicators = [
    'emergency', 'critical', 'danger', 'life threatening', 'safety',
    'flooding', 'fire', 'explosion', 'gas leak', 'electrocution'
  ];
  
  return highWeightIndicators.includes(indicator) ? 3 : 1;
};

// Category-specific priority multipliers
const getCategoryMultiplier = (category, requestType) => {
  const multipliers = {
    'Electricity': {
      high: 1.5, // Electrical issues can be dangerous
      medium: 1.2
    },
    'Gas': {
      high: 2.0, // Gas issues are often critical
      medium: 1.3
    },
    'Water': {
      high: 1.3, // Water issues can escalate quickly
      medium: 1.1
    },
    'Sanitation': {
      high: 1.2, // Health implications
      medium: 1.0
    },
    'Government Documents': {
      high: 0.8, // Usually less urgent
      medium: 0.9
    },
    'Other Facilities': {
      high: 1.0,
      medium: 1.0
    }
  };

  // Service requests generally have lower urgency than complaints
  const typeMultiplier = requestType === 'Service Request' ? 0.8 : 1.0;
  
  const categoryMult = multipliers[category] || { high: 1.0, medium: 1.0 };
  
  return {
    high: categoryMult.high * typeMultiplier,
    medium: categoryMult.medium * typeMultiplier
  };
};

// Analyze description length for priority hints
const analyzeDescriptionLength = (description) => {
  const length = description.length;
  const wordCount = description.split(/\s+/).length;
  
  // Very detailed descriptions often indicate serious issues
  if (length > 200 && wordCount > 40) {
    return 1;
  }
  
  // Very short descriptions might be urgent (emergency situations)
  if (length < 50 && wordCount < 10) {
    const urgentShortPhrases = ['help', 'emergency', 'urgent', 'fire', 'flood'];
    const hasUrgentPhrase = urgentShortPhrases.some(phrase => 
      description.toLowerCase().includes(phrase)
    );
    return hasUrgentPhrase ? 2 : 0;
  }
  
  return 0;
};

// Analyze time-based urgency indicators
const analyzeTimeUrgency = (description) => {
  const timePatterns = [
    /for (\d+) days?/,
    /for (\d+) weeks?/,
    /for (\d+) months?/,
    /since (\d+) days?/,
    /(\d+) hours? ago/
  ];
  
  let urgencyScore = 0;
  
  timePatterns.forEach(pattern => {
    const match = description.match(pattern);
    if (match) {
      const duration = parseInt(match[1]);
      
      if (pattern.source.includes('hours')) {
        urgencyScore += duration > 12 ? 2 : 1;
      } else if (pattern.source.includes('days')) {
        urgencyScore += duration > 3 ? 2 : (duration > 1 ? 1 : 0);
      } else if (pattern.source.includes('weeks')) {
        urgencyScore += duration > 1 ? 3 : 2;
      } else if (pattern.source.includes('months')) {
        urgencyScore += 3;
      }
    }
  });
  
  // Check for "since" patterns
  if (description.includes('since yesterday') || description.includes('since morning')) {
    urgencyScore += 1;
  }
  
  if (description.includes('for long time') || description.includes('for many days')) {
    urgencyScore += 2;
  }
  
  return urgencyScore;
};

// Check for emergency patterns that always indicate high priority
const hasEmergencyPatterns = (description) => {
  const emergencyPatterns = [
    /no (water|electricity|gas) for \d+ days/,
    /entire (area|building|street) (without|no)/,
    /(fire|explosion|flooding|collapsed)/,
    /(danger|risk|safety|hazard)/,
    /can't (breathe|see|walk|access)/,
    /(hospital|medical|health) (emergency|issue|problem)/
  ];
  
  return emergencyPatterns.some(pattern => pattern.test(description));
};

// Get priority with confidence score
export const analyzePriorityWithConfidence = (description, category, requestType) => {
  const priority = analyzePriority(description, category, requestType);
  
  // Calculate confidence based on keyword matches and patterns
  const lowerDesc = description.toLowerCase();
  let confidence = 0.5; // Base confidence
  
  // High confidence indicators
  const definiteIndicators = [
    'emergency', 'urgent', 'critical', 'immediate', 'danger',
    'fire', 'flood', 'explosion', 'gas leak', 'no water', 'no electricity'
  ];
  
  definiteIndicators.forEach(indicator => {
    if (lowerDesc.includes(indicator)) {
      confidence += 0.2;
    }
  });
  
  // Reduce confidence for ambiguous cases
  if (description.length < 20) {
    confidence -= 0.1;
  }
  
  confidence = Math.min(Math.max(confidence, 0.1), 1.0);
  
  return {
    priority,
    confidence: Math.round(confidence * 100),
    reasoning: generatePriorityReasoning(description, priority, category)
  };
};

// Generate human-readable reasoning for the priority assignment
const generatePriorityReasoning = (description, priority, category) => {
  const lowerDesc = description.toLowerCase();
  const reasons = [];
  
  // Emergency keywords
  if (lowerDesc.includes('emergency') || lowerDesc.includes('urgent')) {
    reasons.push('Contains emergency/urgent keywords');
  }
  
  // Safety concerns
  if (lowerDesc.includes('danger') || lowerDesc.includes('safety') || lowerDesc.includes('risk')) {
    reasons.push('Safety concerns identified');
  }
  
  // Duration indicators
  if (lowerDesc.includes('for days') || lowerDesc.includes('for weeks')) {
    reasons.push('Long duration issue');
  }
  
  // Category-specific
  if (category === 'Electricity' && (lowerDesc.includes('sparks') || lowerDesc.includes('fire'))) {
    reasons.push('Electrical safety hazard');
  }
  
  if (category === 'Gas' && lowerDesc.includes('leak')) {
    reasons.push('Gas leak safety concern');
  }
  
  if (category === 'Water' && (lowerDesc.includes('contaminated') || lowerDesc.includes('dirty'))) {
    reasons.push('Water quality health concern');
  }
  
  // Service vs complaint
  if (lowerDesc.includes('application') || lowerDesc.includes('certificate')) {
    reasons.push('Administrative service request');
  }
  
  if (reasons.length === 0) {
    reasons.push(`Standard ${priority} priority based on description analysis`);
  }
  
  return reasons.join(', ');
};

// Batch analyze priorities for multiple submissions
export const batchAnalyzePriorities = (submissions) => {
  return submissions.map(submission => {
    const description = submission.details?.description || submission.description || '';
    const category = submission.category || '';
    const requestType = submission.type === 'Complaint' ? 'File Complaint' : 'Service Request';
    
    const analysis = analyzePriorityWithConfidence(description, category, requestType);
    
    return {
      ...submission,
      aiPriority: analysis.priority,
      aiConfidence: analysis.confidence,
      aiReasoning: analysis.reasoning,
      originalPriority: submission.priority || 'medium'
    };
  });
};
