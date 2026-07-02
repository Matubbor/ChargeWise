const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
require('dotenv').config();

const Port = require('../models/Port');
const User = require('../models/User');
const Booking = require('../models/Booking');

const seed = async () => {
  try {
    if (!process.env.MONGO_URI) throw new Error('MONGO_URI is missing. Add it to your .env file first.');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');
    const filePath = path.join(__dirname, '../../data/ev_charging_ports_seed_100.json');
    const ports = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    await Booking.deleteMany({});
    await Port.deleteMany({});
    await User.deleteMany({});
    await Port.insertMany(ports);
    await User.create([
      { name: 'Admin User', email: 'admin@example.com', password: 'Admin123!', role: 'admin', isEmailVerified: true },
      { name: 'Demo Driver', email: 'driver@example.com', password: 'Driver123!', role: 'user', isEmailVerified: true }
    ]);
    console.log(`Inserted ${ports.length} charging ports`);
    console.log('Created demo users:');
    console.log('Admin login: admin@example.com / Admin123!');
    console.log('Driver login: driver@example.com / Driver123!');
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) { console.error('Seed failed:', error.message); process.exit(1); }
};
seed();
