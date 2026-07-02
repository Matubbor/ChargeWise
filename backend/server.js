const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

const connectDB = require('./src/config/db');
const authRoutes = require('./src/routes/authRoutes');
const portRoutes = require('./src/routes/portRoutes');
const bookingRoutes = require('./src/routes/bookingRoutes');

const app = express();
connectDB();

app.use(cors({
  origin: ['http://localhost:4200', 'http://127.0.0.1:4200'],
  credentials: true
}));
app.use(express.json());
app.use(morgan('dev'));

app.get('/', (req, res) => res.json({ message: 'ChargeWise Backend API is running', endpoints: { health: '/api/health', auth: '/api/auth', ports: '/api/ports', bookings: '/api/bookings' }}));
app.get('/api/health', (req, res) => res.json({ status: 'ok', message: 'ChargeWise Backend is running', timestamp: new Date().toISOString() }));

app.use('/api/auth', authRoutes);
app.use('/api/ports', portRoutes);
app.use('/api/bookings', bookingRoutes);

app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
app.use((err, req, res, next) => { console.error(err.stack); res.status(err.statusCode || 500).json({ message: err.message || 'Server error' }); });

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`ChargeWise Backend running on port ${PORT}`));
