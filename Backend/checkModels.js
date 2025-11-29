// Script to check available Gemini models
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);

const modelsToTest = [
  "gemini-1.5-pro",
  "gemini-1.5-flash",
  "gemini-pro",
  "models/gemini-1.5-pro",
  "models/gemini-1.5-flash"
];

console.log('🔍 Testing available Gemini models...\n');

for (const modelName of modelsToTest) {
  try {
    const model = genAI.getGenerativeModel({ model: modelName });
    const result = await model.generateContent("Hello");
    const response = await result.response;
    console.log(`✅ ${modelName} - WORKS`);
  } catch (error) {
    console.log(`❌ ${modelName} - ${error.message.split('\n')[0]}`);
  }
}

console.log('\n💡 Use the model name that shows ✅ WORKS in your code.');

