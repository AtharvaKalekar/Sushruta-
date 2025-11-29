import { model } from '../config/agentConfig.js';
import { getDrLogAdvice } from "./aiController.js";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { ChatPromptTemplate } from "@langchain/core/prompts";

export const handleOrchestrator = async (req, res) => {
  try {
    const { query } = req.body;

    if (!query) return res.status(400).json({ error: "Query is required" });

    console.log(`🤖 Orchestrator (LangChain) received: "${query}"`);

    // 1. CLASSIFY INTENT using LangChain
    const prompt = ChatPromptTemplate.fromMessages([
      ["system", `You are the Master Orchestrator for Sushruta AI.
      
      YOUR JOB: Route the user's request to the correct specialist agent.
      
      AGENTS:
      1. CLINICAL: For symptoms, diseases, treatments, medical advice, patient diagnosis.
      2. ADMIN: For hospital stats, bed availability, occupancy, predictions, surge data.
      3. GENERAL: For greetings, small talk, or questions about the AI itself.
      
      OUTPUT FORMAT:
      Return ONLY one word: "CLINICAL", "ADMIN", or "GENERAL".
      `],
      ["user", "{input}"],
    ]);

    const outputParser = new StringOutputParser();
    const chain = prompt.pipe(model).pipe(outputParser);

    const result = await chain.invoke({ input: query });
    const intent = result.trim().toUpperCase();

    console.log(`🔀 LangChain Decision: ${intent}`);

    // 2. ROUTE THE TRAFFIC

    // CASE A: Clinical -> Dr. Log Agent
    if (intent.includes("CLINICAL")) {
      console.log("--> Handing over to Dr. Log...");
      req.body.symptom = query;
      return getDrLogAdvice(req, res);
    }

    // CASE B: Admin -> Dashboard Redirect
    if (intent.includes("ADMIN")) {
      console.log("--> Redirecting to Dashboard...");
      return res.json({
        success: true,
        type: "REDIRECT",
        target: "ADMIN_DASHBOARD",
        message: "I'm opening the Command Center Dashboard so you can see the live hospital statistics."
      });
    }

    // CASE C: General -> Chat
    // We can use the same model for a quick chat response
    const chatPrompt = ChatPromptTemplate.fromMessages([
      ["system", "You are Sushruta, a helpful AI Medical Assistant. Be polite and professional."],
      ["user", "{input}"]
    ]);
    const chatChain = chatPrompt.pipe(model).pipe(outputParser);
    const chatResponse = await chatChain.invoke({ input: query });

    return res.json({
      success: true,
      type: "CHAT",
      advice: chatResponse,
      sources: []
    });

  } catch (error) {
    console.error("Orchestrator Error:", error);
    res.status(500).json({ error: "Orchestrator Failed" });
  }
};