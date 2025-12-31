import mongoose from 'mongoose';

const submissionSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  type: { 
    type: String, 
    enum: ['Request', 'Complaint'], 
    required: true 
  },
  category: { 
    type: String, 
    enum: ['Water', 'Electricity', 'Gas', 'Sanitation', 'Documents', 'Other'], 
    required: true 
  },
  details: { 
    type: mongoose.Schema.Types.Mixed, // Changed from Map to Mixed for flexible object storage
    required: true 
  },
  files: [{ 
    fileName: String, 
    fileUrl: String 
  }],
  status: { 
    type: String, 
    default: 'Pending', 
    enum: ['Pending', 'Approved', 'Rejected'] 
  },
  approvedBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Approver' 
  },
  progressUpdates: [{
    updatedBy: String,
    updateText: String,
    timestamp: { type: Date, default: Date.now }
  }],
  chatHistory: [{
    sender: { type: String, enum: ['user', 'bot'] },
    message: String,
    timestamp: { type: Date, default: Date.now }
  }]
}, { 
  timestamps: true 
});

const Submission = mongoose.model('Submission', submissionSchema);
export default Submission;