import 'dotenv/config';
import mongoose from 'mongoose';
import { User } from '../models/User.js';

async function seedAdmin() {
  if (!process.env.MONGO_URI || !process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
    throw new Error('MONGO_URI, ADMIN_EMAIL and ADMIN_PASSWORD are required');
  }
  await mongoose.connect(process.env.MONGO_URI);

  const existing = await User.findOne({ email: process.env.ADMIN_EMAIL.toLowerCase().trim() });
  if (existing) {
    existing.role = 'Super Admin';
    existing.emailVerified = true;
    await existing.save();
  } else {
    await User.create({
      name: 'Nathkrupa Super Admin',
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD,
      role: 'Super Admin',
      emailVerified: true,
    });
  }

  await mongoose.disconnect();
  console.log('Super admin is ready.');
}

seedAdmin().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
