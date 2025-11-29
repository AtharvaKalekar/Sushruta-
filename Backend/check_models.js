import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from 'dotenv';

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);

async function listModels() {
  try {
    // For listing models, we don't need a specific model instance
    // But the SDK structure usually requires getting a model or using a manager.
    // Actually, GoogleGenerativeAI doesn't expose listModels directly on the instance easily in all versions.
    // Let's try a simple fetch to the API endpoint directly to be sure, or use the model's error suggestion.

    // Let's try 'gemini-pro' on default v1
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    console.log("Testing gemini-pro (v1)...");
    const result = await model.generateContent("Hello");
    console.log("Success:", result.response.text());

  } catch (error) {
    console.error("Error with gemini-pro:", error.message);
  }
}

listModels();