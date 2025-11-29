import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import aiRoutes from './routes/aiRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import patientRoutes from './routes/patientRoutes.js';
import { startSentinel } from './agents/sentinel.js';
import orchestratorRoutes from './routes/orchestratorRoutes.js';

// 1. Config
dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;

// 2. Middleware
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:3000', 'http://localhost:5176'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());



// 3. Database Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ Connected to MongoDB (Mumbai_Hacks)'))
  .catch(err => console.error('❌ MongoDB Connection Error:', err));

// 4. Routes
import { protect } from './middleware/authMiddleware.js';

// 4. Routes
app.use('/api/ai', aiRoutes); // Public for now (consult)
app.use('/api/admin', protect, adminRoutes); // Protected
app.use('/api/patients', patientRoutes); // Public for Dashboard Demo (TODO: Protect after Login UI)
app.use('/api/orchestrator', protect, orchestratorRoutes); // Protected

// 5. Basic Health Check
app.get('/', (req, res) => {
  res.send('Sushruta AI Backend is Running 🚀');
});

startSentinel();

// 6. Start
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});