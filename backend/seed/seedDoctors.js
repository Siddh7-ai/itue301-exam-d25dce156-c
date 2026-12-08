const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const DOCTORS_TO_SEED = [
  {
    name: 'Dr. Aarav Mehta',
    specialization: 'General Physician',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: 'Dr. Priya Nair',
    specialization: 'Cardiologist',
    consultationFee: 1200,
    isAvailable: true,
  },
  {
    name: 'Dr. Rohan Kulkarni',
    specialization: 'Dermatologist',
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: 'Dr. Sneha Desai',
    specialization: 'Pediatrician',
    consultationFee: 600,
    isAvailable: false,
  },
];

async function seedDoctors() {
  const mongoUri =
    process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/medislot';

  try {
    await mongoose.connect(mongoUri);

    let insertedCount = 0;
    for (const doctor of DOCTORS_TO_SEED) {
      const result = await Doctor.updateOne(
        { name: doctor.name, specialization: doctor.specialization },
        { $setOnInsert: doctor },
        { upsert: true }
      );
      if (result.upsertedCount > 0) {
        insertedCount += 1;
      }
    }

    const totalDoctors = await Doctor.countDocuments();
    console.log(
      `Doctor seed complete. Newly inserted: ${insertedCount}, Total doctors in DB: ${totalDoctors}`
    );
  } catch (error) {
    console.error(`Doctor seed failed: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedDoctors();
