import mongoose from 'mongoose';

const busStopSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    scheduledTime: { type: String, required: true },
    order: { type: Number, default: 1 },
    coordinates: { type: [Number], default: [0, 0] }
  },
  { _id: false }
);

const busSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: [true, 'Bus ID is required'],
      unique: true,
      trim: true
    },
    routeNumber: {
      type: String,
      required: true
    },
    routeName: {
      type: String,
      required: true
    },
    vehicleNumber: {
      type: String,
      required: true
    },
    driverName: {
      type: String,
      default: ''
    },
    driverPhone: {
      type: String,
      default: ''
    },
    attendantName: {
      type: String,
      default: ''
    },
    capacity: {
      type: Number,
      default: 50
    },
    currentOccupancy: {
      type: Number,
      default: 0
    },
    status: {
      type: String,
      enum: ['In Transit', 'Parked', 'Stopped', 'Delayed', 'Maintenance', 'Completed', 'GPS Unavailable'],
      default: 'In Transit'
    },
    speed: {
      type: Number,
      default: 0
    },
    etaNextStop: {
      type: String,
      default: '—'
    },
    nextStop: {
      type: String,
      default: '—'
    },
    currentStopIndex: {
      type: Number,
      default: 0
    },
    fuelLevel: {
      type: Number,
      default: 100
    },
    lat: {
      type: Number,
      default: 17.653
    },
    lng: {
      type: Number,
      default: 75.918
    },
    lastGpsUpdate: {
      type: String,
      default: 'Live Tracking'
    },
    scheduleNote: {
      type: String,
      default: ''
    },
    stops: [busStopSchema]
  },
  {
    timestamps: true,
    id: false
  }
);

const Bus = mongoose.model('Bus', busSchema);
export default Bus;
