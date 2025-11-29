import express from 'express';
import { handleOrchestrator } from '../controllers/orchestratorController.js';

const router = express.Router();

// The Master Chat Endpoint
router.post('/chat', handleOrchestrator);

export default router;