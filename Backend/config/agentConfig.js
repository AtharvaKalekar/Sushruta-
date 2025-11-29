import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import dotenv from 'dotenv';

dotenv.config();

// Initialize the Gemini Pro model
export const model = new ChatGoogleGenerativeAI({
    model: "gemini-2.5-flash-lite",
    maxOutputTokens: 2048,
    apiKey: process.env.GOOGLE_API_KEY,
    apiVersion: "v1beta",
    baseUrl: "https://generativelanguage.googleapis.com",
});

// Initialize the Gemini Pro Vision model (for future use with images)
export const visionModel = new ChatGoogleGenerativeAI({
    model: "gemini-2.5-flash-lite",
    maxOutputTokens: 2048,
    apiKey: process.env.GOOGLE_API_KEY,
    apiVersion: "v1beta",
    baseUrl: "https://generativelanguage.googleapis.com",
});
