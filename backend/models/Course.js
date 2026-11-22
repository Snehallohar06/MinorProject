import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: [true, 'Course ID is required'],
      unique: true,
      trim: true
    },
    name: {
      type: String,
      required: [true, 'Course name is required'],
      trim: true
    },
    level: {
      type: String,
      enum: ['UG', 'PG', 'Diploma'],
      default: 'UG'
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true
    },
    durationYears: {
      type: Number,
      default: 4
    }
  },
  {
    timestamps: true,
    id: false
  }
);

const Course = mongoose.model('Course', courseSchema);
export default Course;
