import cron from 'node-cron';
import mongoose from 'mongoose';
import { model } from '../config/agentConfig.js';
import { StringOutputParser } from "@langchain/core/output_parsers";
import { ChatPromptTemplate } from "@langchain/core/prompts";

const getDB = () => mongoose.connection.useDb('Mumbai_Hacks');

// 2. AGENTIC RISK ENGINE (LangChain)
const analyzePatientWithAI = async (patient) => {
  try {
    const prompt = ChatPromptTemplate.fromMessages([
      ["system", `You are 'The Sentinel', an autonomous AI monitoring agent for a hospital.
      
      YOUR GOAL: Identify patients at risk of immediate deterioration.
      
      PATIENT DATA:
      Age: {age}
      Gender: {gender}
      Diagnosis: {diagnosis}
      Admission Type: {admission_type}
      
      INSTRUCTIONS:
      1. Analyze the combination of age, diagnosis, and admission type.
      2. Determine a Risk Score (0-100).
      3. If Risk Score > 60, provide a specific clinical reason why.
      4. Output strictly in JSON format: {{ "score": number, "reason": "string" }}
      `],
      ["user", "Analyze this patient."],
    ]);

    const outputParser = new StringOutputParser();
    const chain = prompt.pipe(model).pipe(outputParser);

    const result = await chain.invoke({
      age: patient.age,
      gender: patient.gender,
      diagnosis: patient.diagnosis,
      admission_type: patient.type_of_admission
    });

    // Clean up markdown code blocks if present
    const cleanJson = result.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleanJson);

  } catch (error) {
    console.error("Sentinel AI Error:", error.message);
    return { score: 0, reason: "AI Analysis Failed" };
  }
};

export const startSentinel = () => {
  console.log("👁️  The Sentinel Agent (LangChain) is active...");

  cron.schedule('*/15 * * * * *', async () => {
    try {
      if (mongoose.connection.readyState !== 1) {
        console.log("⏳ Sentinel waiting for DB connection...");
        return;
      }

      const db = getDB();
      const PatientCollection = db.collection('Patients');

      const patientsToCheck = await PatientCollection.aggregate([
        { $match: { status: { $ne: 'Critical' } } },
        { $sample: { size: 3 } } // Check 3 patients every 15s to save API tokens
      ]).toArray();

      if (patientsToCheck.length === 0) return;

      for (const p of patientsToCheck) {
        // Autonomous Decision
        const analysis = await analyzePatientWithAI(p);

        if (analysis.score > 60) {
          console.log(`\n🚨 SENTINEL AGENT ALERT: Patient ${p.name || 'Unknown'} (${p.age}yo)`);
          console.log(`   AI Reasoning: ${analysis.reason} (Score: ${analysis.score})`);

          await PatientCollection.updateOne(
            { _id: p._id },
            {
              $set: {
                status: 'Critical',
                alert_reason: `[AI Agent] ${analysis.reason}`,
                risk_score: analysis.score,
                flagged_at: new Date()
              }
            }
          );
        }
      }

    } catch (error) {
      console.error("Sentinel Loop Error:", error);
    }
  });
};