import mongoose from 'mongoose';

const passwordResetRequestSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    identifier: {
      type: String,
      required: [true, 'Account identifier is required'],
      trim: true
    },
    userName: {
      type: String,
      default: ''
    },
    userEmail: {
      type: String,
      default: ''
    },
    userUsername: {
      type: String,
      default: ''
    },
    userRole: {
      type: String,
      enum: ['admin', 'staff', 'parent', 'student'],
      required: true
    },
    studentId: {
      type: String,
      default: ''
    },
    reason: {
      type: String,
      trim: true,
      default: 'Forgot password - requesting admin assistance'
    },
    status: {
      type: String,
      enum: ['pending', 'completed', 'rejected'],
      default: 'pending'
    },
    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    resolvedAt: {
      type: Date,
      default: null
    },
    adminNote: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

const PasswordResetRequest = mongoose.model('PasswordResetRequest', passwordResetRequestSchema);
export default PasswordResetRequest;
