const mongoose = require('mongoose');

const portSchema = new mongoose.Schema(
  {
    portId: {
      type: String,
      required: true,
      unique: true,
    },

    stationId: {
      type: String,
      required: true,
    },

    stationName: {
      type: String,
      required: true,
    },

    operator: String,
    address: String,
    city: String,
    county: String,
    postcode: String,

    imageUrl: {
      type: String,
      default: '',
    },

    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },

      coordinates: {
        type: [Number],
        required: true,
      },
    },

    portNumber: Number,
    connectorType: String,
    chargerType: String,
    powerKw: Number,
    pricePerKwh: Number,

    availabilityStatus: {
      type: String,
      enum: [
        'Available',
        'In Use',
        'Reserved',
        'Out of Service',
      ],
      default: 'Available',
    },

    availableNow: Boolean,
    estimatedWaitMinutes: Number,
    openTime: String,
    paymentMethods: [String],
    amenities: [String],
    rating: Number,
    reviewCount: Number,
    maxStayMinutes: Number,
    supportedVehicleTypes: [String],
    bookingRequired: Boolean,
    lastServicedDate: String,
    lastUpdated: String,
    isActive: Boolean,
  },
  {
    timestamps: true,
    collection: 'ports',
  },
);

portSchema.index({
  location: '2dsphere',
});

portSchema.index({
  city: 1,
  connectorType: 1,
  availabilityStatus: 1,
  pricePerKwh: 1,
});

module.exports = mongoose.model(
  'Port',
  portSchema,
);