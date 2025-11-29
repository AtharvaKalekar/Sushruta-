import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Patient from './models/Patient.js';

dotenv.config();

const countPatients = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const count = await Patient.countDocuments();
        console.log(`COUNT: ${count}`);
        await mongoose.connection.close();
    } catch (error) {
        console.error(error);
    }
};

countPatients();
