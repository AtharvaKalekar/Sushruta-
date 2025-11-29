import express from 'express';
import { getDrLogAdvice } from '../controllers/aiController.js';

const router = express.Router();

// Route: POST /api/ai/consult
router.post('/consult', getDrLogAdvice);

export default router;