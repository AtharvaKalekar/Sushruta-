import mongoose from 'mongoose';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import csv from 'csv-parser';
import Patient from '../models/Patient.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load env vars
dotenv.config();

// Ensure URI is valid
if (!process.env.MONGO_URI) {
  console.error("❌ ERROR: MONGO_URI missing in .env file");
  process.exit(1);
}

const uri = process.env.MONGO_URI;

const seedPatients = async () => {
  try {
    console.log("🔌 Connecting to MongoDB...");
    await mongoose.connect(uri);
    console.log("✅ Connected to MongoDB");
    
    console.log("🧹 Clearing old 'Patients' collection...");
    await Patient.deleteMany({});

    const results = [];
    
    // TIME TRAVEL MATH: Shift dates from 2017 to 2025 (approx 2900 days)
    const DAYS_TO_SHIFT = 2900;

    // Get absolute path to CSV file
    const csvPath = path.join(__dirname, '../../Data/Surge/HDHI Admission data.csv');
    console.log("📖 Reading CSV from:", csvPath);

    // Read the CSV file
    fs.createReadStream(csvPath)
      .pipe(csv())
      .on('data', (row) => {
        const dateStr = row['D.O.A'] || row['d.o.a'] || row['Date of Admission'];
        
        if (dateStr && !isNaN(new Date(dateStr))) {
          const originalDate = new Date(dateStr);
          
          // Time Travel: Shift date forward to 2024/2025
          const futureDate = new Date(originalDate);
          futureDate.setDate(futureDate.getDate() + DAYS_TO_SHIFT);

          // Build medical condition string
          let conditions = [];
          if (row['DM'] == 1 || row['DM'] === '1') conditions.push("Diabetes");
          if (row['HTN'] == 1 || row['HTN'] === '1') conditions.push("Hypertension");
          if (row['CAD'] == 1 || row['CAD'] === '1') conditions.push("Coronary Artery Disease");
          if (row['CKD'] == 1 || row['CKD'] === '1') conditions.push("Kidney Disease");
          if (row['HB'] && parseFloat(row['HB']) < 10) conditions.push("Anemia");
          
          const medicalCondition = conditions.length > 0 ? conditions.join(", ") : "General Cardiac Care";

          // Normalize gender
          let gender = "Other";
          if (row['GENDER'] === 'M' || row['SEX'] === 'M' || row['GENDER'] === 'Male') gender = "Male";
          if (row['GENDER'] === 'F' || row['SEX'] === 'F' || row['GENDER'] === 'Female') gender = "Female";

          // Determine status based on outcome
          let status = "Stable";
          if (row['OUTCOME'] === 'EXPIRY' || row['OUTCOME'] === 'DEATH') {
            status = "Critical";
          } else if (row['OUTCOME'] === 'DISCHARGE') {
            status = "Recovered";
          }

          // Generate name (since CSV doesn't have names)
          const mrdNo = row['MRD No.'] || row['MRD No'] || Math.random().toString(36).substring(7);
          const name = `Patient ${mrdNo}`;

          // Build test results string
          const testResults = [];
          if (row['HB']) testResults.push(`Hemoglobin: ${row['HB']} g/dL`);
          if (row['GLUCOSE']) testResults.push(`Glucose: ${row['GLUCOSE']} mg/dL`);
          if (row['CREATININE']) testResults.push(`Creatinine: ${row['CREATININE']} mg/dL`);
          const testResultsStr = testResults.length > 0 ? testResults.join(", ") : null;

          // Build medication (placeholder - CSV doesn't have this)
          const medication = conditions.includes("Diabetes") ? "Metformin" : 
                           conditions.includes("Hypertension") ? "Amlodipine" : 
                           "Standard cardiac medications";

          // Build medical summary
          const medicalSummary = `${name} is a ${row['AGE']}-year-old ${gender} with ${medicalCondition}. ` +
                                `Admitted on ${futureDate.toLocaleDateString()}. ` +
                                (testResultsStr ? `Test results: ${testResultsStr}. ` : '') +
                                `Status: ${status}.`;

          // Parse discharge date if available
          let dischargeDate = null;
          if (row['D.O.D'] || row['d.o.d']) {
            try {
              const dod = new Date(row['D.O.D'] || row['d.o.d']);
              if (!isNaN(dod)) {
                dischargeDate = new Date(dod);
                dischargeDate.setDate(dischargeDate.getDate() + DAYS_TO_SHIFT);
              }
            } catch (e) {
              // Ignore invalid dates
            }
          }

          results.push({
            name: name,
            age: Number(row['AGE']) || 0,
            gender: gender,
            medical_condition: medicalCondition,
            medication: medication,
            test_results: testResultsStr,
            admission_date: futureDate,
            discharge_date: dischargeDate,
            status: status,
            medical_summary: medicalSummary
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
          console.log(`✅ Saved batch ${Math.floor(i/chunkSize) + 1}: ${i} to ${i + chunk.length} records`);
        }

        console.log(`✅ SUCCESS: ${results.length} patients seeded into 'Patients' collection!`);
        await mongoose.connection.close();
        process.exit(0);
      })
      .on('error', (error) => {
        console.error("❌ Error reading CSV:", error);
        process.exit(1);
      });

  } catch (error) {
    console.error("🚨 Error:", error);
    process.exit(1);
  }
};

seedPatients();

