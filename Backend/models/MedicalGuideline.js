import mongoose from 'mongoose';

const medicalGuidelineSchema = new mongoose.Schema({
  disease_name: {
    type: String,
    required: true,
    trim: true
  },
  symptoms: {
    type: String,
    trim: true
  },
  recommended_treatment: {
    type: String,
    trim: true
  },
  // AI Integration Field
  symptom_embedding: {
    type: [Number],
    default: []
  }
}, {
  timestamps: true
});

const MedicalGuideline = mongoose.model('MedicalGuideline', medicalGuidelineSchema);

export default MedicalGuideline;

