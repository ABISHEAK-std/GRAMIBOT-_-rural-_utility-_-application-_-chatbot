import genAI from './geminiClient';

// ✅ Helper function to get specific requirements based on user's selection
const getServiceRequirements = (serviceCategory, requestType) => {
  const requirements = {
    'Electricity': {
      'Service Request': [
        "Your Consumer Number 🆔 – If you have an existing connection.",
        "Aadhaar Card ✍ – Clear photo of both sides.",
        "Passport Size Photo 📸 – A recent photo of yourself.",
        "Address Proof 🏠 – Ration Card (optional) or Patta / EB Card.",
        "Rental Agreement / NOC 📑 – If you are renting, provide landlord’s permission.",
        "Previous Electricity Bill 🧾 – If shifting an existing connection."
      ],
      'Complaint': [
        "Consumer Number / EB Service Number 🆔.",
        "Photo or video of the issue 📷 (optional but helpful).",
        "Old Bill 🧾 if complaint is about billing."
      ]
    },
    'Water': {
      'Service Request': [
        "Aadhaar Card ✍.",
        "Patta / Ownership Certificate 📜.",
        "Panchayat Permission Letter 🏢.",
        "Building Plan 🏗 (if applicable).",
        "Address Proof 🏠."
      ],
      'Complaint': [
        "Consumer ID 🆔 (if you have one).",
        "Description of the issue 📝.",
        "Photo or video evidence 📷 (e.g., leaking pipe)."
      ]
    },
    'Roads, Street Lights, or Drainage': {
      'Complaint': [
        "Exact location of the issue 📍.",
        "Aadhaar Card (optional) 🆔.",
        "Photo or video evidence 📷 (e.g., pothole, blocked drain).",
        "Previous complaint ID 🔁 (if follow-up)."
      ]
    },
    'Ration Card / PDS': {
      'Service Request': [
        "Aadhaar cards for all family members 🆔.",
        "Recent family photograph 📸.",
        "Address Proof 🏠.",
        "Old Ration Card 📄 (if you have one).",
        "Income Certificate 💰."
      ],
      'Complaint': [
        "Ration Card Number 🆔.",
        "Ration Shop ID 🏪 (if known).",
        "Clear description of issue 📝 (e.g., missing stock, overcharging)."
      ]
    },
    'Sanitation': {
      'Service Request': [
        "Aadhaar Card of beneficiary 🆔.",
        "BPL Card or SECC proof 💳 (for subsidy).",
        "Passport-size photo 📸.",
        "Ownership Certificate / Patta 📜.",
        "Bank account details 🏦.",
        "Address Proof 🏠.",
        "Site photo 📷 (where toilet will be built).",
        "Mobile number 📱."
      ],
      'Complaint': [
        "Aadhaar number (optional) 🆔.",
        "Description of issue 📝 (e.g., garbage not collected).",
        "Exact location/address 📍.",
        "Photos or videos of the problem 📷."
      ]
    },
    'Gas': {
      'Service Request': [
        "Aadhaar Card ✍.",
        "Passport Size Photo 📸.",
        "Address Proof 🏠.",
        "Ownership Certificate / Patta 📜.",
        "Bank account details 🏦.",
        "Previous gas connection details (if any) 🔗."
      ],
      'Complaint': [
        "Consumer ID 🆔 (if you have one).",
        "Description of the issue 📝.",
        "Photo or video evidence 📷 (e.g., gas leak, connection problem).",
        "Previous complaint ID 🔁 (if follow-up)."
      ]
    },
    'General Grievance': {
      'Complaint': [
        "Aadhaar number (optional) 🆔.",
        "Detailed description of grievance 📝.",
        "Supporting photos, videos, or documents 📎."
      ]
    }
  };

  // Map synonyms to categories
  const categoryMap = {
    'Street Light': 'Roads, Street Lights, or Drainage',
    'Drainage': 'Roads, Street Lights, or Drainage',
    'Roads': 'Roads, Street Lights, or Drainage',
    'Government Documents': 'General Grievance',
    'Other Facilities': 'General Grievance',
    'Gas': 'General Grievance' // Add gas category
  };

  const mappedCategory = categoryMap[serviceCategory] || serviceCategory;

  return requirements[mappedCategory]?.[requestType] || ["Please describe your issue in detail."];
};

// ✅ Revised contextual response generator
export async function generateContextualResponse(userMessage, serviceCategory, requestType) {
  try {
    const requiredInfo = getServiceRequirements(serviceCategory, requestType);

    const contextPrompt = `
You are Gramibot – a friendly AI assistant for government services. 
The user said: "${userMessage}". They selected: ${serviceCategory} (${requestType}).

*CRITICAL FORMATTING RULES - MUST FOLLOW EXACTLY:*
1. Start with a brief greeting acknowledging their ${requestType} for ${serviceCategory}
2. Use NUMBERED LIST format (1., 2., 3., etc.) - each number on its own line
3. For each list item, use this exact format:
   1. **Bold Title with Emoji:** Brief explanation in one sentence.
4. Do NOT use paragraphs or long text blocks
5. Each numbered item must be on a separate line
6. End with exactly: "✅ Once you share these, we'll assist you further!"

Required information to ask for (convert to numbered list with bold titles):
${requiredInfo.join("\n")}

EXAMPLE FORMAT:
Hello! I understand you'd like to file a complaint regarding your electricity service. To help me assist you, please provide the following information:

1. **Issue Description 💡:** Please describe your electricity issue in detail.
2. **Account Number 🧾:** What is your electricity account number?
3. **Location 📍:** What is your service address?
4. **Contact Information 📞:** Please provide your phone number and email.
5. **Date & Time 📅:** When did the issue start?

✅ Once you share these, we'll assist you further!
`;

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const result = await model.generateContent(contextPrompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('Error generating contextual response:', error);
    
    // Fallback response when Gemini API fails
    const fallbackResponse = `Great! I'll help you with your ${requestType} related to ${serviceCategory}. 

To assist you better, I need some information:

1. **Basic Details** 📝 - Please describe your issue or request
2. **Location** 📍 - Where is this happening?
3. **Contact Info** 📱 - Your phone number (optional)
4. **Documents** 📄 - Any relevant documents or photos you can share

✅ Once you share these details, we'll assist you further!`;

    return fallbackResponse;
  }
}

// ✅ Other functions remain unchanged

export async function generateText(prompt, context = '') {
  try {
    const model = genAI?.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const enhancedPrompt = context 
      ? `Context: ${context}\n\nUser: ${prompt}\n\nPlease provide a helpful response as a government services AI assistant.`
      : `User: ${prompt}\n\nPlease provide a helpful response as a government services AI assistant.`;

    const result = await model?.generateContent(enhancedPrompt);
    const response = await result?.response;
    return response?.text();
  } catch (error) {
    console.error('Error in Gemini text generation:', error);
    throw error;
  }
}

export async function streamText(prompt, context = '', onChunk) {
  try {
    const model = genAI?.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const enhancedPrompt = context 
      ? `Context: ${context}\n\nUser: ${prompt}\n\nPlease provide a helpful response as a government services AI assistant.`
      : `User: ${prompt}\n\nPlease provide a helpful response as a government services AI assistant.`;

    const result = await model?.generateContentStream(enhancedPrompt);
    for await (const chunk of result?.stream) {
      const text = chunk?.text();
      if (text) onChunk(text);
    }
  } catch (error) {
    console.error('Error in Gemini streaming text generation:', error);
    throw error;
  }
}

export async function chatWithHistory(prompt, history = [], systemInstruction = '') {
  try {
    // Check if genAI is properly initialized
    if (!genAI) {
      throw new Error('AI service not initialized. Please check configuration.');
    }

    const model = genAI?.getGenerativeModel({ 
      model: 'gemini-1.5-flash',
      systemInstruction: systemInstruction || `You are a helpful AI assistant for government services. 
      You help citizens with complaints, service requests, and information about government services. 
      Be professional, empathetic, and provide accurate information.`
    });

    if (!model) {
      throw new Error('Failed to initialize AI model. Please check configuration.');
    }

    const chat = model?.startChat({ history });
    if (!chat) {
      throw new Error('Failed to start chat session. Please try again.');
    }

    const result = await chat?.sendMessage(prompt);
    if (!result) {
      throw new Error('Failed to get AI response. Please try again.');
    }

    const response = await result?.response;
    if (!response) {
      throw new Error('Failed to process AI response. Please try again.');
    }

    const text = response?.text();
    if (!text) {
      throw new Error('AI response is empty. Please try again.');
    }

    const updatedHistory = [
      ...history,
      { role: 'user', parts: [{ text: prompt }] },
      { role: 'model', parts: [{ text }] }
    ];

    return { response: text, updatedHistory };
  } catch (error) {
    console.error('Error in Gemini chat session:', error);
    
    // Provide more specific error messages
    if (error.message?.includes('API_KEY') || error.message?.includes('not initialized')) {
      throw new Error('AI service configuration error. Please contact support.');
    } else if (error.message?.includes('quota') || error.message?.includes('limit')) {
      throw new Error('AI service quota exceeded. Please try again later.');
    } else if (error.message?.includes('network') || error.message?.includes('fetch')) {
      throw new Error('Network connection error. Please check your internet connection.');
    } else {
      throw new Error(`AI service error: ${error.message || 'Unknown error occurred'}`);
    }
  }
}

export async function analyzeUserIntent(userInput, context = '') {
  try {
    const analysisPrompt = `
Analyze the following user message in the context of government services:

Context: ${context}
User Message: ${userInput}

Return JSON only:
{
  "intent": "complaint|service_request|information|emergency",
  "priority": "low|medium|high|urgent",
  "category": "water|electricity|gas|sanitation|documents|other",
  "entities": {
    "location": "if mentioned",
    "account_number": "if mentioned",
    "urgency_indicators": ["list urgency words"]
  },
  "summary": "short summary of the request"
}
`;

    const model = genAI?.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const result = await model?.generateContent(analysisPrompt);
    const response = await result?.response;

    return JSON.parse(response?.text());
  } catch (error) {
    console.error('Error analyzing user intent:', error);
    return {
      intent: 'information',
      priority: 'medium',
      category: 'other',
      entities: {},
      summary: userInput?.substring(0, 100) + '...'
    };
  }
}