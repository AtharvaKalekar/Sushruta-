import Patient from '../models/Patient.js';

/**
 * Get all patients with pagination
 * @route GET /api/patients
 * @access Public
 */
export const getPatients = async (req, res) => {
  try {
    const patients = await Patient.find()
      .sort({ admission_date: -1 }) // Sort by latest admission
      .limit(50) // Limit to 50 patients
      .select('-embedding'); // Exclude embedding field for performance

    res.status(200).json({
      success: true,
      count: patients.length,
      data: patients
    });
  } catch (error) {
    console.error('Error in getPatients:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching patients',
      error: error.message
    });
  }
};

/**
 * Get a single patient by ID
 * @route GET /api/patients/:id
 * @access Public
 */
export const getPatientById = async (req, res) => {
  try {
    const { id } = req.params;

    const patient = await Patient.findById(id);

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }

    res.status(200).json({
      success: true,
      data: patient
    });
  } catch (error) {
    console.error('Error in getPatientById:', error);
    
    // Handle invalid ObjectId format
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid patient ID format'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error fetching patient',
      error: error.message
    });
  }
};

/**
 * Create a new patient
 * @route POST /api/patients
 * @access Public
 */
export const createPatient = async (req, res) => {
  try {
    const {
      name,
      age,
      gender,
      medical_condition,
      medication,
      test_results,
      admission_date,
      discharge_date,
      status
    } = req.body;

    // Validate required fields
    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Name is required'
      });
    }

    // Auto-generate medical_summary by combining condition + medication + test_results
    const medicalSummaryParts = [];
    
    if (medical_condition) {
      medicalSummaryParts.push(`Medical Condition: ${medical_condition}`);
    }
    
    if (medication) {
      medicalSummaryParts.push(`Current Medication: ${medication}`);
    }
    
    if (test_results) {
      medicalSummaryParts.push(`Test Results: ${test_results}`);
    }

    const medical_summary = medicalSummaryParts.length > 0
      ? medicalSummaryParts.join('. ')
      : 'No medical information available';

    // Create patient
    const patient = await Patient.create({
      name,
      age,
      gender,
      medical_condition,
      medication,
      test_results,
      admission_date: admission_date || new Date(),
      discharge_date,
      status,
      medical_summary // Auto-generated summary
    });

    res.status(201).json({
      success: true,
      message: 'Patient created successfully',
      data: patient
    });
  } catch (error) {
    console.error('Error in createPatient:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error creating patient',
      error: error.message
    });
  }
};

