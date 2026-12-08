const path = require('path');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

function validateDoctorEnv(env) {
  const name = typeof env.TEST_DOCTOR_NAME === 'string' ? env.TEST_DOCTOR_NAME.trim() : '';
  const email = typeof env.TEST_DOCTOR_EMAIL === 'string' ? env.TEST_DOCTOR_EMAIL.toLowerCase().trim() : '';
  const password = typeof env.TEST_DOCTOR_PASSWORD === 'string' ? env.TEST_DOCTOR_PASSWORD : '';
  const phone = typeof env.TEST_DOCTOR_PHONE === 'string' ? env.TEST_DOCTOR_PHONE.trim() : '';

  const errors = [];

  if (!name) {
    errors.push('TEST_DOCTOR_NAME is required.');
  }
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    errors.push('TEST_DOCTOR_EMAIL must be a valid email address.');
  }
  if (!password || password.length < 6) {
    errors.push('TEST_DOCTOR_PASSWORD must be at least 6 characters long.');
  }
  if (!phone || !/^\d{10}$/.test(phone)) {
    errors.push('TEST_DOCTOR_PHONE must be exactly 10 digits.');
  }

  return {
    isValid: errors.length === 0,
    errors,
    data: { name, email, password, phone },
  };
}

async function seedDoctorUser() {
  const validation = validateDoctorEnv(process.env);
  if (!validation.isValid) {
    console.error('Invalid test doctor configuration:');
    validation.errors.forEach((msg) => console.error(`- ${msg}`));
    process.exitCode = 1;
    return;
  }

  const { name, email, password, phone } = validation.data;

  try {
    await connectDB();

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await User.updateOne(
      { email },
      {
        $setOnInsert: {
          name,
          email,
          password: hashedPassword,
          phone,
          role: 'doctor',
        },
      },
      { upsert: true }
    );

    if (result.upsertedCount > 0) {
      console.log(`Test doctor user created successfully for "${email}".`);
      return;
    }

    const existingUser = await User.findOne({ email }).select('role email');
    if (existingUser && existingUser.role !== 'doctor') {
      console.error(
        `Error: Account "${email}" already exists with role "${existingUser.role}". Refusing to promote to "doctor".`
      );
      process.exitCode = 1;
      return;
    }

    console.log(
      `Test doctor user already exists for "${email}". No duplicate account created.`
    );
  } catch (error) {
    console.error(`Failed to seed test doctor user: ${error.message}`);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
}

seedDoctorUser();
