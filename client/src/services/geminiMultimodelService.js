import genAI from './geminiClient';

/**
 * Generates text based on a text prompt and an uploaded image
 * @param {string} prompt - The text prompt
 * @param {File} imageFile - The image file
 * @returns {Promise<string>} The generated text
 */
export async function generateTextFromImage(prompt, imageFile) {
  try {
    const model = genAI?.getGenerativeModel({ model: 'gemini-1.5-pro' });

    // Convert image file to base64
    const toBase64 = (file) =>
      new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.onerror = (error) => reject(error);
      });

    const imageBase64 = await toBase64(imageFile);
    const imagePart = {
      inlineData: {
        data: imageBase64,
        mimeType: imageFile?.type,
      },
    };

    const enhancedPrompt = `
    Context: You are analyzing an image submitted as part of a government service request or complaint.
    
    User prompt: ${prompt}
    
    Please analyze the image and provide helpful insights or information that would be relevant for government service processing. 
    Be specific about what you observe and how it relates to the user's request.
    `;

    const result = await model?.generateContent([enhancedPrompt, imagePart]);
    const response = await result?.response;
    return response?.text();
  } catch (error) {
    console.error('Error in multimodal generation:', error);
    throw new Error('Unable to process image at this time. Please try again or describe the issue in text.');
  }
}

/**
 * Analyzes document images for government document verification
 * @param {File} documentImage - The document image file
 * @param {string} documentType - Expected document type
 * @returns {Promise<object>} Analysis results
 */
export async function analyzeDocumentImage(documentImage, documentType = 'government document') {
  try {
    const model = genAI?.getGenerativeModel({ model: 'gemini-1.5-pro' });

    const toBase64 = (file) =>
      new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.onerror = (error) => reject(error);
      });

    const imageBase64 = await toBase64(documentImage);
    const imagePart = {
      inlineData: {
        data: imageBase64,
        mimeType: documentImage?.type,
      },
    };

    const analysisPrompt = `
    You are analyzing a ${documentType} image for a government service application.
    
    Please analyze the document and return a JSON response with the following structure:
    {
      "isReadable": true/false,
      "documentType": "detected document type",
      "quality": "excellent|good|fair|poor",
      "issues": ["list of any quality issues"],
      "extractedInfo": {
        "relevantFields": "any clearly visible information that might be relevant"
      },
      "recommendations": ["suggestions for improvement if needed"],
      "isAcceptable": true/false
    }
    
    Focus on document clarity, completeness, and whether it would be acceptable for government processing.
    Return only valid JSON.
    `;

    const result = await model?.generateContent([analysisPrompt, imagePart]);
    const response = await result?.response;
    
    try {
      return JSON.parse(response?.text());
    } catch (parseError) {
      console.error('Error parsing document analysis:', parseError);
      return {
        isReadable: false,
        documentType: documentType,
        quality: 'unknown',
        issues: ['Unable to analyze document'],
        extractedInfo: {},
        recommendations: ['Please ensure document is clear and well-lit'],
        isAcceptable: false
      };
    }
  } catch (error) {
    console.error('Error analyzing document image:', error);
    throw new Error('Unable to analyze document image. Please ensure the image is clear and try again.');
  }
}

/**
 * Processes multiple images for service requests or complaints
 * @param {File[]} imageFiles - Array of image files
 * @param {string} context - Context for the images
 * @returns {Promise<Array>} Array of analysis results
 */
export async function processMultipleImages(imageFiles, context = 'government service request') {
  try {
    const results = [];
    
    for (let i = 0; i < imageFiles?.length; i++) {
      const file = imageFiles?.[i];
      try {
        const analysis = await generateTextFromImage(
          `Analyze this image in the context of: ${context}. This is image ${i + 1} of ${imageFiles?.length}.`,
          file
        );
        
        results?.push({
          filename: file?.name,
          size: file?.size,
          type: file?.type,
          analysis: analysis,
          processed: true
        });
      } catch (error) {
        results?.push({
          filename: file?.name,
          size: file?.size,
          type: file?.type,
          error: error?.message,
          processed: false
        });
      }
    }
    
    return results;
  } catch (error) {
    console.error('Error processing multiple images:', error);
    throw new Error('Error processing images. Please try again.');
  }
}