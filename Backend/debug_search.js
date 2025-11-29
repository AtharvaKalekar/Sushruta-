import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { GoogleGenerativeAI } from '@google/generative-ai';

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
const model = genAI.getGenerativeModel({ model: "text-embedding-004" });

async function debug() {
  try {
    console.log("1️⃣  Connecting to MongoDB...");
    // We assume your .env URI already points to /Mumbai_Hacks
    await mongoose.connect(process.env.MONGO_URI);
    
    // Access the Native MongoDB driver directly to avoid Mongoose wrappers
    const db = mongoose.connection.db;
    console.log(`✅ Connected to database: ${db.databaseName}`);

    // CHECK 1: Does Collection Exist?
    const collections = await db.listCollections().toArray();
    const collectionNames = collections.map(c => c.name);
    
    if (!collectionNames.includes('TreatmentDB')) {
      console.error("❌ CRITICAL ERROR: Collection 'TreatmentDB' NOT FOUND.");
      console.log(`   Collections found in ${db.databaseName}:`, collectionNames);
      console.log("   ACTION: Check if you imported the CSV into the right place.");
      process.exit(1);
    }
    console.log("✅ Collection 'TreatmentDB' found.");

    // CHECK 2: Do documents have vectors?
    const collection = db.collection('TreatmentDB');
    const sampleDoc = await collection.findOne({ symptom_embedding: { $exists: true } });
    
    if (!sampleDoc) {
      console.error("❌ CRITICAL ERROR: No documents found with 'symptom_embedding' field.");
      console.log("   ACTION: Run 'node scripts/activate_MumbaiHacks.js' again.");
      process.exit(1);
    }
    console.log("✅ Vectors found in documents.");
    
    // CHECK 3: Check Index Status (Optional, harder to check via code, so we skip to search)

    // CHECK 4: Attempt Search
    console.log("\n2️⃣  Testing AI Vector Search...");
    const query = "fever and shivering";
    const embedding = await model.embedContent(query);
    const vector = embedding.embedding.values;

    const results = await collection.aggregate([
      {
        "$vectorSearch": {
          "index": "vector_index", 
          "path": "symptom_embedding",
          "queryVector": vector,
          "numCandidates": 100,
          "limit": 3
        }
      },
      {
        "$project": { disease_name: 1, Name: 1, score: { $meta: "vectorSearchScore" } }
      }
    ]).toArray();

    if (results.length === 0) {
      console.error("❌ SEARCH FAILED: Returned 0 results.");
      console.log("   Possible Cause: Index Name mismatch.");
      console.log("   Please go to MongoDB Atlas -> Search -> Indexes.");
      console.log("   Ensure the index is named exactly 'vector_index' (case sensitive).");
      console.log("   Ensure the index status is 'Active'.");
    } else {
      console.log("✅ SEARCH SUCCESS! Dr. Log is working.");
      console.log("   Result 1:", results[0]);
    }

    process.exit();
  } catch (error) {
    console.error("🚨 SCRIPT CRASH:", error);
    process.exit(1);
  }
}

debug();