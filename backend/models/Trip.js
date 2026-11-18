import mongoose from 'mongoose';

const tripSchema = new mongoose.Schema({
  tripId: { type: String, required: true, unique: true, trim: true },
  busId: { type: String, required: true, index: true },
  routeNumber: { type: String, default: '' },
  routeName: { type: String, default: '' },
  driverName: { type: String, default: '' },
  startedBy: { type: String, default: '' },
  date: { type: String, required: true, index: true },
  startTime: { type: String, default: '' },
  endTime: { type: String, default: '' },
  status: { type: String, enum: ['Active', 'Completed', 'Cancelled'], default: 'Active' },
  totalBoarded: { type: Number, default: 0 },
  totalDeparted: { type: Number, default: 0 },
  tripType: { type: String, enum: ['Morning', 'Evening', 'Special'], default: 'Morning' },
  notes: { type: String, default: '' }
}, { timestamps: true });

const Trip = mongoose.model('Trip', tripSchema);
export default Trip;
