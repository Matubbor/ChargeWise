const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  port: { type: mongoose.Schema.Types.ObjectId, ref: 'Port', required: true },
  portId: { type: String, required: true },
  stationName: String,
  city: String,
  bookingDate: { type: String, required: true },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  vehicleRegistration: { type: String, required: true },
  vehicleType: { type: String, default: 'Car' },
  status: { type: String, enum: ['Pending', 'Confirmed', 'Cancelled', 'Completed'], default: 'Confirmed' },
  estimatedCost: Number
}, { timestamps: true, collection: 'bookings' });

bookingSchema.index({ user: 1, bookingDate: 1 });
bookingSchema.index({ portId: 1, bookingDate: 1, startTime: 1 });

module.exports = mongoose.model('Booking', bookingSchema);
