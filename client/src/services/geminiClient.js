import { GoogleGenerativeAI } from '@google/generative-ai';

/**
 * Initialize the Gemini client with API key from environment variables
 * @returns {GoogleGenerativeAI} Configured Gemini client instance
 */
const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

console.log('🔍 Debug: Checking Gemini API configuration...');
console.log('🔍 Debug: API Key present:', apiKey ? 'Yes (length: ' + apiKey.length + ')' : 'No');

if (!apiKey) {
  console.error('❌ VITE_GEMINI_API_KEY environment variable is not set!');
  console.error('❌ Please create a .env file in the client directory with: VITE_GEMINI_API_KEY=your_api_key_here');
  console.error('❌ Current env vars:', import.meta.env);
  throw new Error('VITE_GEMINI_API_KEY environment variable is not set!');
}

if (apiKey === 'your_actual_api_key_here' || apiKey.length < 10) {
  console.error('❌ Invalid API key detected. Please check your .env file.');
  throw new Error('Invalid API key detected. Please check your .env file.');
}

let genAI;
try {
  genAI = new GoogleGenerativeAI(apiKey);
} catch (error) {
  console.error('Failed to initialize Gemini client:', error);
  throw new Error('Failed to initialize AI service. Please check your API key.');
}

export default genAI;