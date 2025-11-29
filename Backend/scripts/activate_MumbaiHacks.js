import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { GoogleGenerativeAI } from '@google/generative-ai';

// FIX: Look for .env in the current folder (Backend)
dotenv.config();

// DEBUG CHECK
if (!process.env.MONGO_URI) {
  console.error("❌ ERROR: Could not find .env file or MONGO_URI is missing.");
  console.error("   Make sure you are running this from the 'Backend' folder.");
  console.error("   Current Directory:", process.cwd());
  process.exit(1);
}

const uri = process.env.MONGO_URI; 
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
const model = genAI.getGenerativeModel({ model: "text-embedding-004" });

// Schema to read your raw data
const TreatmentSchema = new mongoose.Schema({
  symptom_embedding: [Number] 
}, { collection: 'TreatmentDB', strict: false });

const TreatmentModel = mongoose.model('TreatmentModel', TreatmentSchema);

const activate = async () => {
  try {
    console.log("🔌 Connecting to DB...");
    // Use specific Mumbai_Hacks DB
    await mongoose.connect(uri, { dbName: 'Mumbai_Hacks' });
    
    console.log(`✅ Connected to MongoDB.`);

    // 1. Check data count
    const totalCount = await TreatmentModel.countDocuments();
    console.log(`📊 Total Documents in TreatmentDB: ${totalCount}`);

    if (totalCount === 0) {
      console.error("❌ ERROR: Collection is EMPTY. Please Import CSV via Compass first!");
      process.exit(1);
    }

    // 2. Find docs missing the vector
    const docs = await TreatmentModel.find({ 
      symptom_embedding: { $exists: false } 
    });
    
    console.log(`🔍 Found ${docs.length} documents that need AI activation.`);

    // 3. Process them
    for (const doc of docs) {
      // Handle capitalization
      const rawData = doc._doc || doc;
      const text = rawData.Symptoms || rawData.symptoms || rawData.SYMPTOMS;

      if (text) {
        const result = await model.embedContent(text);
        doc.symptom_embedding = result.embedding.values;
        await doc.save();
        console.log(`⚡ Activated: ${rawData.Name || rawData.name || "Disease"}`);
      } else {
        console.log(`⚠️ Skipping doc: No 'Symptoms' field found.`);
      }
    }

    console.log("🎉 ACTIVATION COMPLETE.");
    process.exit();

  } catch (error) {
    console.error("🚨 Error:", error);
    process.exit(1);
  }
};

activate();