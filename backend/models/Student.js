import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: [true, 'Student university ID is required'],
      unique: true,
      trim: true
    },
    name: {
      type: String,
      required: [true, 'Student name is required'],
      trim: true
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      default: ''
    },
    avatar: {
      type: String,
      default: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
    },
    course: {
      type: String,
      required: [true, 'Course is required'],
      trim: true
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true
    },
    specialization: {
      type: String,
      default: ''
    },
    academicYear: {
      type: String,
      default: '1st Year'
    },
    semester: {
      type: String,
      default: 'Semester 1'
    },
    phone: {
      type: String,
      default: ''
    },
    parentContact: {
      type: String,
      default: ''
    },
    parentName: {
      type: String,
      default: ''
    },
    parentEmail: {
      type: String,
      default: ''
    },
    assignedBus: {
      type: String,
      default: 'BUS-01'
    },
    assignedRoute: {
      type: String,
      default: 'Route 01'
    },
    pickupStop: {
      type: String,
      default: 'Campus Stop'
    },
    scheduledTime: {
      type: String,
      default: '07:15 AM'
    },
    seatNumber: {
      type: String,
      default: 'Seat 01A'
    },
    biometricStatus: {
      type: String,
      enum: ['Enrolled', 'Pending'],
      default: 'Pending'
    },
    status: {
      type: String,
      enum: ['Active', 'Inactive'],
      default: 'Active'
    },
    currentTripStatus: {
      type: String,
      enum: ['Pending', 'Boarded', 'Departed'],
      default: 'Pending'
    },
    lastBoardingTime: {
      type: String,
      default: '—'
    },
    lastDepartureTime: {
      type: String,
      default: '—'
    }
  },
  {
    timestamps: true,
    id: false
  }
);

const Student = mongoose.model('Student', studentSchema);
export default Student;
