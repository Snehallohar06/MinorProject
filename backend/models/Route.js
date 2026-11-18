import mongoose from 'mongoose';

const routeSchema = new mongoose.Schema(
  {
    routeNumber: { type: String, required: true, unique: true, trim: true },
    routeName: { type: String, required: true, trim: true },
    busId: { type: String, default: '' },
    startPoint: { type: String, required: true },
    endPoint: { type: String, default: 'MIT-VPU Campus' },
    totalStops: { type: Number, default: 0 },
    estimatedDuration: { type: String, default: '' },
    operatingHours: { type: String, default: '07:00 AM - 08:30 AM' },
    status: { type: String, enum: ['Active', 'Inactive', 'Suspended'], default: 'Active' },
    stops: [
      {
        id: String,
        name: { type: String, required: true },
        scheduledTime: { type: String, required: true },
        order: { type: Number, default: 1 },
        coordinates: { type: [Number], default: [0, 0] },
        _id: false
      }
    ],
    daysOfOperation: {
      type: [String],
      default: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    }
  },
  { timestamps: true }
);

const Route = mongoose.model('Route', routeSchema);
export default Route;
