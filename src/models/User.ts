import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['Customer', 'Admin', 'Vendor'],
    default: 'Customer'
  },
  profileImage: {
    type: String,
    default: null
  },
  phoneNumber: {
    type: String,
    default: null
  },
  resetPasswordToken: {
    type: String,
    default: null
  },
  resetPasswordExpires: {
    type: Date,
    default: null
  }
}, { timestamps: true });

// Add text index for search
userSchema.index({ username: 'text', email: 'text' });

export default mongoose.model('User', userSchema);