const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Port = require('../models/Port');

const findPort = async (id) => {
  const conditions = [{ portId: id }];
  if (mongoose.Types.ObjectId.isValid(id)) conditions.push({ _id: id });
  return Port.findOne({ $or: conditions });
};

const createBooking = async (req, res, next) => {
  try {
    const { portId, bookingDate, startTime, endTime, vehicleRegistration, vehicleType } = req.body;
    if (!portId || !bookingDate || !startTime || !endTime || !vehicleRegistration) return res.status(400).json({ message: 'portId, bookingDate, startTime, endTime and vehicleRegistration are required.' });
    const port = await findPort(portId);
    if (!port) return res.status(404).json({ message: 'Charging port not found.' });
    if (port.availabilityStatus === 'Out of Service') return res.status(400).json({ message: 'This charging port is currently out of service.' });
    const clash = await Booking.findOne({ port: port._id, bookingDate, startTime, status: { $in: ['Pending', 'Confirmed'] } });
    if (clash) return res.status(400).json({ message: 'This charging slot is already booked.' });
    const estimatedCost = Number((port.pricePerKwh * (port.powerKw / 4)).toFixed(2));
    const booking = await Booking.create({ user: req.user._id, port: port._id, portId: port.portId, stationName: port.stationName, city: port.city, bookingDate, startTime, endTime, vehicleRegistration, vehicleType: vehicleType || 'Car', status: 'Confirmed', estimatedCost });
    port.availabilityStatus = 'Reserved'; port.availableNow = false; port.estimatedWaitMinutes = Math.max(port.estimatedWaitMinutes || 0, 30); port.lastUpdated = new Date().toISOString(); await port.save();
    res.status(201).json(booking);
  } catch (error) { next(error); }
};

const getMyBookings = async (req, res, next) => {
  try { const bookings = await Booking.find({ user: req.user._id }).populate('port').sort({ createdAt: -1 }); res.json(bookings); } catch (error) { next(error); }
};

const getAllBookings = async (req, res, next) => {
  try {
    const filter = {}; if (req.query.status) filter.status = req.query.status;
    const bookings = await Booking.find(filter).populate('user', 'name email role').populate('port').sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) { next(error); }
};

const updateBookingStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['Pending', 'Confirmed', 'Cancelled', 'Completed'].includes(status)) return res.status(400).json({ message: 'Invalid booking status.' });
    const booking = await Booking.findByIdAndUpdate(req.params.id, { status }, { new: true }).populate('port');
    if (!booking) return res.status(404).json({ message: 'Booking not found.' });
    if (['Cancelled', 'Completed'].includes(status) && booking.port) { booking.port.availabilityStatus = 'Available'; booking.port.availableNow = true; booking.port.estimatedWaitMinutes = 0; booking.port.lastUpdated = new Date().toISOString(); await booking.port.save(); }
    res.json(booking);
  } catch (error) { next(error); }
};

const cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('port');
    if (!booking) return res.status(404).json({ message: 'Booking not found.' });
    const isOwner = booking.user.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) return res.status(403).json({ message: 'You can only cancel your own bookings.' });
    booking.status = 'Cancelled'; await booking.save();
    if (booking.port) { booking.port.availabilityStatus = 'Available'; booking.port.availableNow = true; booking.port.estimatedWaitMinutes = 0; booking.port.lastUpdated = new Date().toISOString(); await booking.port.save(); }
    res.json({ message: 'Booking cancelled successfully.', booking });
  } catch (error) { next(error); }
};

module.exports = { createBooking, getMyBookings, getAllBookings, updateBookingStatus, cancelBooking };
