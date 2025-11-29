# AI Model Training & Improvement Guide

## Current Implementation

**Status**: ✅ **No training required!**

Your application uses **Google Gemini 1.5 Flash**, which is a pre-trained Large Language Model (LLM). You don't need to train it from scratch.

### How It Works Now:
- Direct prompt to Gemini API
- Uses patient context in the prompt
- Relies on Gemini's general medical knowledge

---

## Optional: Improve with RAG (Retrieval Augmented Generation)

While you don't *need* to train a model, you can significantly improve accuracy by implementing **RAG** using your `MedicalGuideline` database.

### What is RAG?
RAG = Retrieval Augmented Generation
- Retrieves relevant medical guidelines from your database
- Injects them into the AI prompt
- AI uses your specific guidelines + its general knowledge

### Benefits:
1. ✅ More accurate responses based on YOUR protocols
2. ✅ Consistent with your hospital's guidelines
3. ✅ Can cite specific guidelines
4. ✅ Better for domain-specific knowledge

---

## Implementation Options

### Option 1: Simple Keyword-Based Retrieval (Easiest)
**No embeddings needed** - Just search by keywords

```javascript
// In aiController.js
import MedicalGuideline from '../models/MedicalGuideline.js';

export const getTreatmentAdvice = async (req, res) => {
  // ... existing code ...
  
  // NEW: Retrieve relevant guidelines
  const relevantGuidelines = await MedicalGuideline.find({
    $or: [
      { disease_name: { $regex: currentSymptoms, $options: 'i' } },
      { symptoms: { $regex: currentSymptoms, $options: 'i' } }
    ]
  }).limit(5);
  
  // Add guidelines to prompt
  const guidelinesText = relevantGuidelines
    .map(g => `Disease: ${g.disease_name}\nSymptoms: ${g.symptoms}\nTreatment: ${g.recommended_treatment}`)
    .join('\n\n');
  
  const prompt = `You are Sushruta, an expert medical AI assistant.

Hospital Medical Guidelines:
${guidelinesText || 'No specific guidelines found'}

Patient Context: ${patientSummary || 'No patient context available'}
Current Symptoms: ${currentSymptoms}

Task: 
1. Analyze the potential risks.
2. Suggest a treatment plan based on the hospital guidelines above and standard medical protocols.
3. Cite any potential side effects of the suggested medication.

Keep the response professional, concise, and structured.`;
  
  // ... rest of code ...
};
```

---

### Option 2: Semantic Search with Embeddings (Better Accuracy)
**Uses embeddings for semantic similarity**

Requires:
1. Embedding generation (using Google's embedding model)
2. Vector similarity search

**Steps:**

1. **Install embedding package:**
```bash
cd Backend
npm install @langchain/google-genai
```

2. **Create embedding utility:**
```javascript
// Backend/utils/embeddings.js
import { GoogleGenerativeAIEmbeddings } from '@langchain/google-genai';

const embeddings = new GoogleGenerativeAIEmbeddings({
  modelName: 'models/embedding-001',
  apiKey: process.env.GOOGLE_API_KEY,
});

export const generateEmbedding = async (text) => {
  const embedding = await embeddings.embedQuery(text);
  return embedding;
};

export const findSimilarGuidelines = async (symptomText, limit = 5) => {
  const symptomEmbedding = await generateEmbedding(symptomText);
  
  // Use cosine similarity to find similar guidelines
  // (You'd need to implement vector search or use MongoDB Atlas Vector Search)
  
  return similarGuidelines;
};
```

3. **Update aiController to use embeddings:**
```javascript
import { findSimilarGuidelines } from '../utils/embeddings.js';

// In getTreatmentAdvice:
const similarGuidelines = await findSimilarGuidelines(currentSymptoms, 5);
```

---

### Option 3: Use MongoDB Atlas Vector Search (Best for Production)
**If using MongoDB Atlas**, you can use built-in vector search:

1. Create vector search index in MongoDB Atlas
2. Store embeddings in `MedicalGuideline.symptom_embedding`
3. Query using vector similarity

---

## What Data Do You Need?

### For Option 1 (Simple):
Just populate your `MedicalGuideline` collection with data:

```javascript
// Example data structure
{
  disease_name: "Hypertension",
  symptoms: "High blood pressure, headaches, dizziness",
  recommended_treatment: "ACE inhibitors, lifestyle modifications, regular monitoring"
}
```

### For Option 2/3 (Embeddings):
1. Populate `MedicalGuideline` with your medical knowledge
2. Generate embeddings for each guideline's symptoms
3. Store embeddings in `symptom_embedding` field

---

## Recommended Approach

### Phase 1: Start Simple (Option 1)
1. ✅ Populate `MedicalGuideline` database with your hospital's protocols
2. ✅ Implement keyword-based retrieval
3. ✅ Test and validate

### Phase 2: Upgrade to Embeddings (Option 2)
1. ✅ Add embedding generation
2. ✅ Implement semantic search
3. ✅ Compare results with Phase 1

---

## Sample MedicalGuideline Data

You can seed your database with initial guidelines:

```javascript
// Backend/utils/seedGuidelines.js
import MedicalGuideline from '../models/MedicalGuideline.js';

const guidelines = [
  {
    disease_name: "Hypertension",
    symptoms: "High blood pressure, headaches, dizziness, blurred vision",
    recommended_treatment: "ACE inhibitors (e.g., Lisinopril), lifestyle modifications (diet, exercise), regular BP monitoring. Monitor for kidney function."
  },
  {
    disease_name: "Type 2 Diabetes",
    symptoms: "Increased thirst, frequent urination, fatigue, blurred vision",
    recommended_treatment: "Metformin as first-line, blood glucose monitoring, dietary counseling, HbA1c checks every 3 months"
  },
  {
    disease_name: "Pneumonia",
    symptoms: "Cough, fever, chest pain, shortness of breath",
    recommended_treatment: "Antibiotics (Amoxicillin or Azithromycin), rest, hydration, chest X-ray for confirmation"
  },
  // Add more...
];

export const seedGuidelines = async () => {
  await MedicalGuideline.insertMany(guidelines);
  console.log('Guidelines seeded!');
};
```

---

## Summary

### Do You Need Training Data?
**No** - The model is pre-trained and works out of the box.

### Should You Add Your Data?
**Yes** - For better accuracy and consistency with your protocols:

1. **Minimum**: Populate `MedicalGuideline` database
2. **Better**: Implement simple keyword-based retrieval (Option 1)
3. **Best**: Add semantic search with embeddings (Option 2/3)

### Quick Start:
1. Add medical guidelines to your database
2. Implement Option 1 (keyword search) - takes ~30 minutes
3. Test and iterate

---

## Next Steps

1. **Decide**: Start with Option 1 (simple) or go straight to Option 2 (embeddings)
2. **Populate**: Add your medical guidelines to the database
3. **Implement**: Update `aiController.js` to retrieve and use guidelines
4. **Test**: Compare responses with/without guidelines

Would you like me to implement Option 1 (simple keyword-based RAG) for you?

