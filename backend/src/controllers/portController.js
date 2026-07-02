const mongoose = require('mongoose');
const Port = require('../models/Port');

const buildPortFilter = (query) => {
  const filter = {};
  if (query.search) {
    filter.$or = [
      { stationName: { $regex: query.search, $options: 'i' } },
      { address: { $regex: query.search, $options: 'i' } },
      { city: { $regex: query.search, $options: 'i' } },
      { postcode: { $regex: query.search, $options: 'i' } },
      { operator: { $regex: query.search, $options: 'i' } }
    ];
  }
  if (query.city) filter.city = { $regex: `^${query.city}$`, $options: 'i' };
  if (query.connectorType) filter.connectorType = query.connectorType;
  if (query.chargerType) filter.chargerType = query.chargerType;
  if (query.availabilityStatus) filter.availabilityStatus = query.availabilityStatus;
  if (query.availableNow === 'true') filter.availableNow = true;
  if (query.availableNow === 'false') filter.availableNow = false;
  if (query.maxPrice) filter.pricePerKwh = { ...(filter.pricePerKwh || {}), $lte: Number(query.maxPrice) };
  if (query.minPower) filter.powerKw = { $gte: Number(query.minPower) };
  return filter;
};

const getSortOption = (sortBy) => {
  const sortOptions = { priceAsc: { pricePerKwh: 1 }, priceDesc: { pricePerKwh: -1 }, powerAsc: { powerKw: 1 }, powerDesc: { powerKw: -1 }, ratingDesc: { rating: -1 }, cityAsc: { city: 1 }, newest: { createdAt: -1 } };
  return sortOptions[sortBy] || { stationName: 1, portNumber: 1 };
};

const getPorts = async (req, res, next) => {
  try {
    const filter = buildPortFilter(req.query);
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
    const skip = (page - 1) * limit;
    const [ports, total] = await Promise.all([Port.find(filter).sort(getSortOption(req.query.sortBy)).skip(skip).limit(limit), Port.countDocuments(filter)]);
    res.json({ data: ports, total, page, pages: Math.ceil(total / limit) });
  } catch (error) { next(error); }
};

const getPortById = async (req, res, next) => {
  try {
    const id = req.params.id;
    const conditions = [{ portId: id }];
    if (mongoose.Types.ObjectId.isValid(id)) conditions.push({ _id: id });
    const port = await Port.findOne({ $or: conditions });
    if (!port) return res.status(404).json({ message: 'Port not found.' });
    res.json(port);
  } catch (error) { next(error); }
};

const createPort = async (req, res, next) => {
  try { const port = await Port.create(req.body); res.status(201).json(port); } catch (error) { next(error); }
};

const updatePort = async (req, res, next) => {
  try {
    const id = req.params.id;
    const conditions = [{ portId: id }];
    if (mongoose.Types.ObjectId.isValid(id)) conditions.push({ _id: id });
    const port = await Port.findOneAndUpdate({ $or: conditions }, req.body, { new: true, runValidators: true });
    if (!port) return res.status(404).json({ message: 'Port not found.' });
    res.json(port);
  } catch (error) { next(error); }
};

const deletePort = async (req, res, next) => {
  try {
    const id = req.params.id;
    const conditions = [{ portId: id }];
    if (mongoose.Types.ObjectId.isValid(id)) conditions.push({ _id: id });
    const port = await Port.findOneAndDelete({ $or: conditions });
    if (!port) return res.status(404).json({ message: 'Port not found.' });
    res.json({ message: 'Port deleted successfully.' });
  } catch (error) { next(error); }
};

const getPortStats = async (req, res, next) => {
  try {
    const [totalPorts, availablePorts, reservedPorts, inUsePorts, outOfServicePorts, cities, priceStats] = await Promise.all([
      Port.countDocuments(), Port.countDocuments({ availabilityStatus: 'Available' }), Port.countDocuments({ availabilityStatus: 'Reserved' }), Port.countDocuments({ availabilityStatus: 'In Use' }), Port.countDocuments({ availabilityStatus: 'Out of Service' }), Port.distinct('city'), Port.aggregate([{ $group: { _id: null, minPrice: { $min: '$pricePerKwh' }, maxPrice: { $max: '$pricePerKwh' }, averagePrice: { $avg: '$pricePerKwh' }, maxPower: { $max: '$powerKw' } } }])
    ]);
    res.json({ totalPorts, availablePorts, reservedPorts, inUsePorts, outOfServicePorts, cities: cities.sort(), priceStats: priceStats[0] || {} });
  } catch (error) { next(error); }
};

module.exports = { getPorts, getPortById, createPort, updatePort, deletePort, getPortStats };
