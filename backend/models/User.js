import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a name'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Please provide an email address'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email address'
      ]
    },
    username: {
      type: String,
      required: [true, 'Please provide a username or university ID'],
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: [true, 'Please provide a password'],
      minlength: 6,
      select: false
    },
    role: {
      type: String,
      enum: ['admin', 'staff', 'parent', 'student'],
      default: 'student'
    },
    roleLabel: {
      type: String,
      default: function () {
        switch (this.role) {
          case 'admin':
            return 'Administrator';
          case 'staff':
            return 'Transport Staff';
          case 'parent':
            return 'Parent / Guardian';
          case 'student':
            return 'University Student';
          default:
            return 'User';
        }
      }
    },
    roleTitle: {
      type: String,
      default: ''
    },
    avatar: {
      type: String,
      default: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
    },
    phone: {
      type: String,
      default: ''
    },
    // Optional link to student record for student or parent role
    studentId: {
      type: String,
      default: ''
    },
    wardStudentId: {
      type: String,
      default: ''
    },
    wardStudentIds: {
      type: [String],
      default: []
    }
  },
  {
    timestamps: true
  }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);
export default User;
