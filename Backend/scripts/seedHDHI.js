import mongoose from 'mongoose';
import dotenv from 'dotenv';
import fs from 'fs';
import csv from 'csv-parser';

// Load env vars
dotenv.config(); 

// Ensure URI is valid
if (!process.env.MONGO_URI) {
  console.error("❌ ERROR: MONGO_URI missing in .env file");
  process.exit(1);
}

const uri = process.env.MONGO_URI;

// 1. Define Patient Schema (Optimized for AdminOps)
const PatientSchema = new mongoose.Schema({
  // Core Fields for Prediction
  admission_date: Date,
  discharge_date: Date,
  type_of_admission: String, // Critical for resource planning (Emergency vs OPD)
  
  // Demographics
  age: Number,
  gender: String,
  rural_urban: String,
  
  // Medical Context (Good for filtering)
  diagnosis: String, // We will combine DM, HTN, etc. into a string
  outcome: String    // DISCHARGE / EXPIRY
}, { collection: 'Patients' });

const Patient = mongoose.model('Patient', PatientSchema);

const seedHDHI = async () => {
  try {
    console.log("🔌 Connecting to Mumbai_Hacks...");
    // Force specific database name
    await mongoose.connect(uri, { dbName: 'Mumbai_Hacks' });
    
    console.log("🧹 Clearing old 'Patients' collection...");
    await Patient.deleteMany({});

    const results = [];
    
    // TIME TRAVEL MATH:
    // Dataset is ~2017. We want it to be ~2025.
    // Shift by roughly 8 years (approx 2900 days)
    const DAYS_TO_SHIFT = 2900; 

    console.log("📖 Reading CSV from: ../Data/Surge/HDHI Admission data.csv");

    // 2. READ THE FILE
    fs.createReadStream('../Data/Surge/HDHI Admission data.csv') // <--- YOUR EXACT PATH
      .pipe(csv())
      .on('data', (row) => {
        
        // 3. PARSE DATES (Handle "D.O.A" column)
        // Note: CSV headers might be case-sensitive. We check variations.
        const dateStr = row['D.O.A'] || row['d.o.a'] || row['Date of Admission'];
        
        if (dateStr && !isNaN(new Date(dateStr))) {
            const originalDate = new Date(dateStr);
            
            // Time Travel: Shift date forward to 2024/2025
            const futureDate = new Date(originalDate);
            futureDate.setDate(futureDate.getDate() + DAYS_TO_SHIFT);

            // 4. BUILD DIAGNOSIS STRING
            // The CSV uses "1" for Yes and "0" for No
            let conditions = [];
            if (row['DM'] == 1) conditions.push("Diabetes");
            if (row['HTN'] == 1) conditions.push("Hypertension");
            if (row['CAD'] == 1) conditions.push("Coronary Artery Disease");
            if (row['CKD'] == 1) conditions.push("Kidney Disease");
            if (row['HB'] < 10) conditions.push("Anemia"); // Infer from Low Hemoglobin
            
            const diagnosisStr = conditions.length > 0 ? conditions.join(", ") : "General Cardiac Care";

            // 5. NORMALIZE GENDER
            let gender = "Unknown";
            if (row['GENDER'] === 'M' || row['SEX'] === 'M') gender = "Male";
            if (row['GENDER'] === 'F' || row['SEX'] === 'F') gender = "Female";

            // 6. PUSH TO ARRAY
            results.push({
                admission_date: futureDate,
                type_of_admission: row['TYPE OF ADMISSION'] || "OPD",
                age: Number(row['AGE']),
                gender: gender,
                rural_urban: row['RURAL'] === 'R' ? 'Rural' : 'Urban',
                diagnosis: diagnosisStr,
                outcome: row['OUTCOME']
            });
        }
      })
      .on('end', async () => {
        console.log(`🚀 Found ${results.length} valid records.`);
        console.log(`🕒 Shifting dates to 2025...`);
        
        // Batch Insert (Chunks of 1000)
        const chunkSize = 1000;
        for (let i = 0; i < results.length; i += chunkSize) {
            const chunk = results.slice(i, i + chunkSize);
            await Patient.insertMany(chunk);
            console.log(`Saved batch ${i} to ${i + chunk.length}`);
        }

        console.log("✅ SUCCESS: 'Patients' collection populated!");
        process.exit();
      });

  } catch (error) {
    console.error("🚨 Error:", error);
    process.exit(1);
  }
};

seedHDHI();