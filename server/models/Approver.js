import mongoose from 'mongoose';

const approverSchema = new mongoose.Schema({
  clerkId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  municipality: { type: String, required: true },
  department: { type: String, required: true }, // This is where department comes from
  email: { type: String },
  phoneNumber: { type: String }
}, { timestamps: true });

const Approver = mongoose.model('Approver', approverSchema);
export default Approver;