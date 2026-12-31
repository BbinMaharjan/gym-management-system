require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const isProduction = String(process.env.NODE_ENV || '').toLowerCase() === 'production';
const SUPERADMIN_EMAIL = String(process.env.SUPERADMIN_EMAIL || 'superadmin@gym.com')
  .trim()
  .toLowerCase();
const SUPERADMIN_PASSWORD = process.env.SUPERADMIN_PASSWORD || (isProduction ? '' : 'SuperAdmin@123');

const seedSuperAdmin = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is required');
    }
    if (!SUPERADMIN_PASSWORD || SUPERADMIN_PASSWORD.length < 8) {
      throw new Error(
        'SUPERADMIN_PASSWORD must be set (min 8 characters) when seeding in production'
      );
    }
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 });
    console.log('MongoDB connected for seeding');

    const existing = await User.findOne({ email: SUPERADMIN_EMAIL });
    if (existing) {
      console.log('SuperAdmin already exists');
      return;
    }

    await User.create({
      name: 'SuperAdmin',
      email: SUPERADMIN_EMAIL,
      password: SUPERADMIN_PASSWORD,
      role: 'superadmin',
      permissions: [],
      isActive: true,
    });

    console.log('SuperAdmin created successfully');
    console.log(`Email: ${SUPERADMIN_EMAIL}`);
    if (!process.env.SUPERADMIN_PASSWORD) {
      console.log('Using the development default password. Set SUPERADMIN_PASSWORD to change it.');
    }
  } catch (err) {
    console.error('Seeding failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect().catch(() => {});
  }
};

seedSuperAdmin();
