import mongoose from 'mongoose';

const boardingRecordSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: [true, 'Record ID is required'],
      unique: true,
      trim: true
    },
    studentId: {
      type: String,
      required: [true, 'Student ID is required'],
      trim: true,
      index: true
    },
    studentName: {
      type: String,
      required: [true, 'Student name is required']
    },
    course: {
      type: String,
      default: ''
    },
    busId: {
      type: String,
      required: [true, 'Bus ID is required'],
      index: true
    },
    routeNumber: {
      type: String,
      default: ''
    },
    stopName: {
      type: String,
      default: ''
    },
    eventType: {
      type: String,
      enum: ['Boarding', 'Departure'],
      default: 'Boarding'
    },
    method: {
      type: String,
      default: 'Prototype Identification'
    },
    confidence: {
      type: String,
      default: '99.2%'
    },
    timestamp: {
      type: String,
      required: true
    },
    date: {
      type: String,
      required: true,
      index: true
    },
    verified: {
      type: Boolean,
      default: true
    },
    tripId: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true,
    id: false
  }
);

const BoardingRecord = mongoose.model('BoardingRecord', boardingRecordSchema);
export default BoardingRecord;
