import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: [true, 'Notification ID is required'],
      unique: true,
      trim: true
    },
    title: {
      type: String,
      required: [true, 'Notification title is required'],
      trim: true
    },
    description: {
      type: String,
      default: ''
    },
    category: {
      type: String,
      enum: ['boarding', 'departure', 'delay', 'arrival', 'system'],
      default: 'system'
    },
    time: {
      type: String,
      default: 'Just now'
    },
    date: {
      type: String,
      default: () => new Date().toISOString().split('T')[0]
    },
    timestamp: {
      type: String,
      default: () =>
        new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    },
    type: {
      type: String,
      enum: ['success', 'info', 'warning', 'danger'],
      default: 'info'
    },
    read: {
      type: Boolean,
      default: false
    },
    studentId: {
      type: String,
      default: ''
    },
    studentName: {
      type: String,
      default: ''
    },
    busId: {
      type: String,
      default: ''
    },
    routeNumber: {
      type: String,
      default: ''
    },
    recipientRole: {
      type: String,
      default: 'all'
    },
    // Private targeting: MongoDB User._id string for parent-specific notifications
    recipientUserId: {
      type: String,
      default: ''
    },
    // Trip reference for boarding/departure notifications
    tripId: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

// Index for efficient parent-specific queries
notificationSchema.index({ recipientUserId: 1, createdAt: -1 });

const Notification = mongoose.model('Notification', notificationSchema);
export default Notification;
