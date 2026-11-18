import mongoose from 'mongoose';

const locationPingSchema = new mongoose.Schema(
  {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    speed: { type: Number, default: 0 },
    timestamp: { type: Date, default: Date.now }
  },
  { _id: false }
);

const trackingSchema = new mongoose.Schema(
  {
    busId: { type: String, required: true, unique: true, index: true },
    currentLat: { type: Number, default: 17.653 },
    currentLng: { type: Number, default: 75.918 },
    currentSpeed: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['In Transit', 'Stopped', 'Parked', 'Delayed', 'GPS Unavailable'],
      default: 'Parked'
    },
    nextStop: { type: String, default: '--' },
    etaNextStop: { type: String, default: '--' },
    currentStopIndex: { type: Number, default: 0 },
    fuelLevel: { type: Number, default: 100 },
    lastGpsUpdate: { type: Date, default: Date.now },
    locationHistory: { type: [locationPingSchema], default: [] },
    tripId: { type: String, default: '' }
  },
  { timestamps: true }
);

const Tracking = mongoose.model('Tracking', trackingSchema);
export default Tracking;
