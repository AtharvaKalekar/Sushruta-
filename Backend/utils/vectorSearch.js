import { GoogleGenerativeAI } from '@google/generative-ai';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);

// Helper function to get embedding with fallbacks
async function getEmbedding(text) {
  // List of models to try (Newest -> Oldest)
  const modelsToTry = ["text-embedding-004", "embedding-001", "gemini-embedding-001"];

  for (const modelName of modelsToTry) {
    try {
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.embedContent(text);
      return result.embedding.values;
    } catch (error) {
      console.warn(`⚠️ Embedding model '${modelName}' failed. Trying next...`, error.message);
    }
  }
  throw new Error("All embedding models failed. Check network connection.");
}

export const searchMedicalDB = async (queryText) => {
  try {
    // 1. Generate Vector (with Auto-Fallback)
    const userVector = await getEmbedding(queryText);

    if (!userVector) throw new Error("Failed to generate embedding");

    // 2. Get the correct database and collection
    // SAFETY LOCK: Forces connection to 'Mumbai_Hacks' database
    const db = mongoose.connection.useDb('Mumbai_Hacks');
    const collection = db.collection('TreatmentDB');

    // 3. Run Vector Search
    const results = await collection.aggregate([
      {
        "$vectorSearch": {
          "index": "vector_index",       // Must match Atlas Index Name
          "path": "symptom_embedding",   // Must match Field Name in DB
          "queryVector": userVector,
          "numCandidates": 100,
          "limit": 3
        }
      },
      {
        "$project": {
          "_id": 0,
          "disease_name": 1,
          "Name": 1,
          "symptoms": 1,
          "Symptoms": 1,
          "treatment": 1,
          "Treatment": 1,
          "Treatments": 1,
          "score": { "$meta": "vectorSearchScore" }
        }
      }
    ]).toArray();

    // 4. Normalize Data
    return results.map(doc => ({
      disease: doc.disease_name || doc.Name || "Unknown Condition",
      symptoms: doc.symptoms || doc.Symptoms || "No symptoms listed",
      treatment: doc.treatment || doc.Treatment || doc.Treatments || "Consult a doctor",
      score: doc.score
    }));

  } catch (error) {
    console.error("Vector Search Error:", error);
    throw error;
  }
};