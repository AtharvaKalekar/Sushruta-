import express from 'express';
import {
  getPatients,
  getPatientById,
  createPatient
} from '../controllers/patientController.js';

const router = express.Router();

// GET /api/patients - Get all patients
router.get('/', getPatients);

// GET /api/patients/:id - Get patient by ID
router.get('/:id', getPatientById);

// POST /api/patients - Create new patient
router.post('/', createPatient);

export default router;

