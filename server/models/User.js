// server/models/User.js
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  clerkId: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  firstName: { type: String, required: true },
  lastName: { type: String },
  municipality: { type: String }, // Added municipality field
  phoneNumber: { type: String },
  address: { type: String }
}, { timestamps: true });

const User = mongoose.model('User', userSchema);
export default User;