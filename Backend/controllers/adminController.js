import { GoogleGenerativeAI } from "@google/generative-ai";
import mongoose from "mongoose";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
// Use the new standard model
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

export const getSurgePrediction = async (req, res) => {
  try {
    console.log("📊 AdminOps is calculating trends...");
    
    // 1. Connect to the specific 'Patients' collection in Mumbai_Hacks
    const db = mongoose.connection.useDb('Mumbai_Hacks');
    const PatientCollection = db.collection('Patients');

    // 2. AGGREGATE: Get data for the last 30 days
    // Since we time-traveled data to ~2025, we just look for the "latest" data available in DB
    // Instead of hardcoding a date, let's find the most recent admission first
    const lastEntry = await PatientCollection.findOne({}, { sort: { admission_date: -1 } });
    
    if (!lastEntry) {
      return res.status(404).json({ success: false, error: "No patient data found." });
    }

    const lastDate = new Date(lastEntry.admission_date);
    const thirtyDaysAgo = new Date(lastDate);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    console.log(`📅 Analyzing data from ${thirtyDaysAgo.toISOString().split('T')[0]} to ${lastDate.toISOString().split('T')[0]}`);

    // 3. Run the Aggregation Pipeline
    const dailyCounts = await PatientCollection.aggregate([
      { 
        $match: { 
          admission_date: { $gte: thirtyDaysAgo, $lte: lastDate } 
        } 
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$admission_date" } },
          total: { $sum: 1 },
          // Count Emergency vs OPD
          emergency_count: { 
            $sum: { 
               $cond: [{ $regexMatch: { input: "$type_of_admission", regex: /Emerg/i } }, 1, 0] 
            } 
          }
        }
      },
      { $sort: { _id: 1 } }
    ]).toArray();

    // 4. Format Data for AI (Text representation of the numbers)
    const dataString = dailyCounts.map(d => 
        `Date: ${d._id} | Total Admissions: ${d.total} | Emergency Cases: ${d.emergency_count}`
    ).join('\n');

    // 5. ASK GEMINI (Forecasting)
    const prompt = `
      You are AdminOps, a Hospital Resource Planning AI.
      
      DATA: Daily Patient Admissions for the last 30 days:
      ${dataString}

      TASK:
      1. Analyze the trend (Is it rising? Are weekends busier?).
      2. PREDICT the exact patient count for the NEXT 3 DAYS after the last date in the list.
      3. Suggest specific resources (e.g., "Add 2 nurses for night shift").

      OUTPUT FORMAT (Strict JSON):
      {
        "trend_summary": "Admissions are rising by 10%...",
        "forecast": [
           { "date": "YYYY-MM-DD", "predicted_total": 25, "predicted_emergency": 5 },
           { "date": "YYYY-MM-DD", "predicted_total": 28, "predicted_emergency": 6 },
           { "date": "YYYY-MM-DD", "predicted_total": 24, "predicted_emergency": 4 }
        ],
        "resource_advice": "Due to predicted surge on [Date]..."
      }
    `;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    
    // Clean JSON (remove markdown ticks)
    const cleanJson = responseText.replace(/```json|```/g, '').trim();
    const parsedAI = JSON.parse(cleanJson);

    // 6. Send to Frontend
    res.json({ 
      success: true, 
      historical_data: dailyCounts, // Real data for the line chart (Past)
      prediction: parsedAI          // AI data for the dotted line (Future)
    });

  } catch (error) {
    console.error("AdminOps Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};
export const getSentinelAlerts = async (req, res) => {
  try {
    const db = mongoose.connection.useDb('Mumbai_Hacks');
    const Patient = db.collection('Patients');

    // Fetch the 5 most recent CRITICAL alerts
    const alerts = await Patient.find({ status: 'Critical' })
      .sort({ flagged_at: -1 }) // Newest first
      .limit(5)
      .toArray();

    res.json({ success: true, alerts });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};