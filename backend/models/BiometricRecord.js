import mongoose from 'mongoose';

const biometricRecordSchema = new mongoose.Schema(
  {
    studentId: {
      type: String,
      required: [true, 'Student ID is required'],
      unique: true,
      trim: true,
      index: true
    },
    embedding: {
      type: String, // AES-256-GCM encrypted, base64 encoded
      required: [true, 'Face embedding is required'],
      select: false // Never included in queries by default
    },
    embeddingIv: {
      type: String, // Initialization vector for decryption
      required: true,
      select: false
    },
    embeddingTag: {
      type: String, // Auth tag for GCM verification
      required: true,
      select: false
    },
    embeddingDimension: {
      type: Number,
      default: 512
    },
    modelVersion: {
      type: String,
      default: 'buffalo_l'
    },
    enrolledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    enrolledByName: {
      type: String,
      default: ''
    },
    enrolledAt: {
      type: Date,
      default: Date.now
    },
    lastUpdatedAt: {
      type: Date,
      default: Date.now
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

const BiometricRecord = mongoose.model('BiometricRecord', biometricRecordSchema);
export default BiometricRecord;
