import express from 'express';
// FIX: Add 'getSentinelAlerts' inside the curly braces
import { getSurgePrediction, getSentinelAlerts } from '../controllers/adminController.js';

const router = express.Router();

// Existing route
router.get('/predict', getSurgePrediction);

// New route for Sentinel
router.get('/alerts', getSentinelAlerts);

export default router;