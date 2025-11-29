import { model } from '../config/agentConfig.js';
import { searchMedicalDB } from "../utils/vectorSearch.js";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { ChatPromptTemplate } from "@langchain/core/prompts";

export const getDrLogAdvice = async (req, res) => {
  try {
    const { symptom } = req.body;

    if (!symptom) {
      return res.status(400).json({ success: false, error: "Symptom is required" });
    }

    console.log(`🔎 Dr. Log (LangChain Agent) is analyzing: "${symptom}"`);

    // 1. Search Database (Tool Simulation)
    let similarCases = [];
    try {
      similarCases = await searchMedicalDB(symptom);
    } catch (err) {
      console.warn("Vector search failed:", err.message);
    }

    // 2. Construct Context
    let contextText = "";
    if (similarCases && similarCases.length > 0) {
      contextText = similarCases.map(c =>
        `Case: ${c.disease}\nSymptoms: ${c.symptoms}\nTreatment: ${c.treatment}`
      ).join("\n---\n");
    } else {
      contextText = "No specific hospital records found matching these symptoms.";
    }

    // 3. Create LangChain Chain
    const prompt = ChatPromptTemplate.fromMessages([
      ["system", `You are Dr. Log, an advanced AI Medical Consultant.
      
      PATIENT CONTEXT:
      {patient_context}

      CONTEXT FROM HOSPITAL DATABASE:
      {context}
      
      INSTRUCTIONS:
      1. Analyze the patient's symptoms based on the provided context.
      2. If the context has relevant cases, cite them as "Similar cases in our database show..."
      3. If the context is empty, use your general medical knowledge but state "Based on general medical protocols..."
      4. Be concise, professional, and empathetic.
      5. Always end with: "Disclaimer: I am an AI. Please consult a human specialist."`],
      ["user", "{input}"],
    ]);

    const outputParser = new StringOutputParser();
    const chain = prompt.pipe(model).pipe(outputParser);

    // Construct Patient Context String
    const patientContext = req.body.patient
      ? `Age: ${req.body.patient.age}, Gender: ${req.body.patient.gender}, Conditions: ${req.body.patient.medical_condition}, Meds: ${req.body.patient.medication}`
      : "No specific patient selected.";

    // 4. Run Chain
    const response = await chain.invoke({
      context: contextText,
      patient_context: patientContext,
      input: symptom
    });

    // 5. Send Response
    res.json({
      success: true,
      advice: response,
      sources: similarCases
    });

  } catch (error) {
    console.error("Dr. Log Agent Error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Internal Server Error"
    });
  }
};