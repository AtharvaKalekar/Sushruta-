import mongoose from 'mongoose';

const patientSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  age: {
    type: Number,
    min: 0
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other'],
    trim: true
  },
  medical_condition: {
    type: String,
    trim: true
  },
  medication: {
    type: String,
    trim: true
  },
  test_results: {
    type: String,
    trim: true
  },
  admission_date: {
    type: Date,
    default: Date.now
  },
  discharge_date: {
    type: Date
  },
  status: {
    type: String,
    enum: ['Critical', 'Stable', 'Recovered'],
    trim: true
  },
  // AI Integration Fields
  medical_summary: {
    type: String,
    trim: true
  },
  embedding: {
    type: [Number],
    default: []
  }
}, {
  timestamps: true
});

const Patient = mongoose.model('Patient', patientSchema);

export default Patient;

