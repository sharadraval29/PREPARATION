import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Otp from './models/Otp.js';

dotenv.config();

const inspectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/govexam_prep');
    console.log('\n======================================================');
    console.log('🔍   GOVEXAM PREP DATABASE INSPECTION REPORT   🔍');
    console.log('======================================================\n');

    // 1. Fetch and list Users
    const users = await User.find({}).sort({ createdAt: -1 });
    console.log(`👥  REGISTERED USERS (${users.length}):`);
    if (users.length === 0) {
      console.log('   (No users registered in the database yet)');
    } else {
      users.forEach((u, i) => {
        console.log(`   [${i + 1}] Name: ${u.name.padEnd(16)} | Email: ${u.email.padEnd(28)} | Verified: ${u.isVerified ? '✅ Yes' : '❌ No'} | Role: ${u.role}`);
      });
    }

    console.log('\n------------------------------------------------------\n');

    // 2. Fetch and list pending verification codes
    const otps = await Otp.find({}).sort({ createdAt: -1 });
    console.log(`🔑  PENDING OTP CODES (${otps.length}):`);
    if (otps.length === 0) {
      console.log('   (No active OTP codes waiting for verification)');
    } else {
      otps.forEach((o, i) => {
        console.log(`   [${i + 1}] Email: ${o.email.padEnd(28)} | OTP Code: ${o.otp} | Created: ${o.createdAt.toLocaleTimeString()}`);
      });
    }

    console.log('\n======================================================\n');
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Database connection failed:', err.message);
    process.exit(1);
  }
};

inspectDB();
