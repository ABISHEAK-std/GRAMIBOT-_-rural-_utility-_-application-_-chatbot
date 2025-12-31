// // server/controllers/submissionController.js
// import mongoose from 'mongoose';
// import Submission from '../models/Submission.js';
// import User from '../models/User.js';
// import Approver from '../models/Approver.js';

// // @desc    Get all submissions
// // @route   GET /api/submissions
// const getSubmissions = async (req, res) => {
//   try {
//     const submissions = await Submission.find({})
//       .populate('userId', 'firstName email municipality')
//       .populate('approvedBy', 'name department')
//       .sort({ createdAt: -1 });
    
//     res.status(200).json({
//       success: true,
//       count: submissions.length,
//       data: submissions
//     });
//   } catch (error) {
//     console.error('Error fetching submissions:', error);
//     res.status(500).json({ 
//       success: false,
//       message: 'Server Error',
//       error: error.message 
//     });
//   }
// };

// // @desc    Create a new submission
// // @route   POST /api/submissions
// const createSubmission = async (req, res) => {
//   try {
//     const { type, category, details, userId, files } = req.body;

//     // Validation
//     if (!type || !category || !details || !userId) {
//       return res.status(400).json({ 
//         success: false,
//         message: 'Please provide all required fields: type, category, details, and userId' 
//       });
//     }

//     // Validate ObjectId format
//     if (!mongoose.Types.ObjectId.isValid(userId)) {
//       return res.status(400).json({ 
//         success: false,
//         message: 'Invalid userId format' 
//       });
//     }

//     // Check if user exists
//     const userExists = await User.findById(userId);
//     if (!userExists) {
//       return res.status(404).json({ 
//         success: false,
//         message: 'User not found' 
//       });
//     }

//     // Validate enum values
//     if (!['Request', 'Complaint'].includes(type)) {
//       return res.status(400).json({ 
//         success: false,
//         message: 'Type must be either "Request" or "Complaint"' 
//       });
//     }

//     if (!['Water', 'Electricity', 'Gas', 'Sanitation', 'Documents', 'Other'].includes(category)) {
//       return res.status(400).json({ 
//         success: false,
//         message: 'Invalid category provided' 
//       });
//     }

//     const submission = await Submission.create({
//       type,
//       category,
//       details,
//       userId: new mongoose.Types.ObjectId(userId),
//       files: files || []
//     });

//     // Populate the created submission
//     await submission.populate('userId', 'firstName email municipality');

//     res.status(201).json({
//       success: true,
//       message: 'Submission created successfully',
//       data: submission
//     });

//   } catch (error) {
//     console.error('Error creating submission:', error);
    
//     // Handle validation errors
//     if (error.name === 'ValidationError') {
//       const messages = Object.values(error.errors).map(err => err.message);
//       return res.status(400).json({
//         success: false,
//         message: 'Validation Error',
//         errors: messages
//       });
//     }

//     res.status(500).json({ 
//       success: false,
//       message: 'Server Error',
//       error: error.message 
//     });
//   }
// };

// // @desc    Get single submission
// // @route   GET /api/submissions/:id
// const getSubmissionById = async (req, res) => {
//   try {
//     const submission = await Submission.findById(req.params.id)
//       .populate('userId', 'firstName email municipality')
//       .populate('approvedBy', 'name department');

//     if (!submission) {
//       return res.status(404).json({
//         success: false,
//         message: 'Submission not found'
//       });
//     }

//     res.status(200).json({
//       success: true,
//       data: submission
//     });
//   } catch (error) {
//     console.error('Error fetching submission:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Server Error',
//       error: error.message
//     });
//   }
// };

// // @desc    Create a test user (for testing purposes)
// // @route   POST /api/submissions/test-user
// const createTestUser = async (req, res) => {
//   try {
//     const testUser = await User.create({
//       clerkId: 'test_user_clerk_id_' + Date.now(),
//       email: 'testuser' + Date.now() + '@example.com',
//       firstName: 'Test',
//       lastName: 'User',
//       municipality: 'Nagpur Municipal Corporation'
//     });

//     res.status(201).json({
//       success: true,
//       message: 'Test user created successfully',
//       data: testUser
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: 'Error creating test user',
//       error: error.message
//     });
//   }
// };

// // @desc    Create a test approver (for testing purposes)  
// // @route   POST /api/submissions/test-approver
// const createTestApprover = async (req, res) => {
//   try {
//     const testApprover = await Approver.create({
//       clerkId: 'test_approver_clerk_id_' + Date.now(),
//       name: 'John Approver',
//       municipality: 'Nagpur Municipal Corporation',
//       department: 'Sanitation Department'
//     });

//     res.status(201).json({
//       success: true,
//       message: 'Test approver created successfully',
//       data: testApprover
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: 'Error creating test approver',
//       error: error.message
//     });
//   }
// };

// export { getSubmissions, createSubmission, getSubmissionById, createTestUser, createTestApprover };

import mongoose from 'mongoose';
import Submission from '../models/Submission.js';
import User from '../models/User.js';
import Approver from '../models/Approver.js';

// @desc    Get all submissions
// @route   GET /api/submissions
const getSubmissions = async (req, res) => {
  try {
    const submissions = await Submission.find({})
      .populate('userId', 'firstName email')
      .populate('approvedBy', 'name department')
      .select('+chatHistory') // Include chatHistory in the response
      .sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      count: submissions.length,
      data: submissions
    });
  } catch (error) {
    console.error('Error fetching submissions:', error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// @desc    Create a new submission
// @route   POST /api/submissions
const createSubmission = async (req, res) => {
  try {
    const { type, category, details, userId, files, userInfo, chatHistory } = req.body;

    if (!type || !category || !details) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields' });
    }

    let actualUserId = userId;

    // If no userId provided or user doesn't exist, create a new user record
    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      // Extract user information from details or use defaults
      const userDetails = {
        clerkId: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        email: details.contactEmail || `user${Date.now()}@example.com`,
        firstName: details.contactName || 'Anonymous',
        lastName: 'User',
        municipality: 'Chennai Municipal Corporation' // Default municipality
      };

      try {
        const newUser = await User.create(userDetails);
        actualUserId = newUser._id;
        console.log('Created new user for submission:', newUser._id);
      } catch (userError) {
        console.error('Error creating user:', userError);
        return res.status(500).json({ 
          success: false, 
          message: 'Failed to create user record' 
        });
      }
    } else {
      // Check if existing user exists
    const userExists = await User.findById(userId);
    if (!userExists) {
      return res.status(404).json({ success: false, message: 'User not found' });
      }
    }

    const submission = await Submission.create({
      type,
      category,
      details,
      userId: actualUserId,
      files: files || [],
      chatHistory: chatHistory || []
    });

    await submission.populate('userId', 'firstName email');

    res.status(201).json({
      success: true,
      message: 'Submission created successfully',
      data: submission
    });

  } catch (error) {
    console.error('Error creating submission:', error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// @desc    Get single submission by ID
// @route   GET /api/submissions/:id
const getSubmissionById = async (req, res) => {
  try {
    const submission = await Submission.findById(req.params.id)
      .populate('userId', 'firstName email')
      .populate('approvedBy', 'name department')
      .select('+chatHistory'); // Include chatHistory in the response

    if (!submission) {
      return res.status(404).json({ success: false, message: 'Submission not found' });
    }

    res.status(200).json({ success: true, data: submission });
  } catch (error) {
    console.error('Error fetching submission:', error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// @desc    Update submission status (approve/reject) and add progress
// @route   PUT /api/submissions/:id
const updateSubmissionStatus = async (req, res) => {
  try {
    const { status, progressUpdate, approverId } = req.body;

    const submission = await Submission.findById(req.params.id);

    if (!submission) {
      return res.status(404).json({ success: false, message: 'Submission not found' });
    }

    if (status) {
      if (!['Approved', 'Rejected'].includes(status)) {
        return res.status(400).json({ success: false, message: 'Invalid status value' });
      }
      submission.status = status;
      submission.approvedBy = approverId;
    }

    if (progressUpdate && progressUpdate.updateText && progressUpdate.updatedBy) {
      submission.progressUpdates.push(progressUpdate);
    }

    const updatedSubmission = await submission.save();

    res.status(200).json({
      success: true,
      message: 'Submission updated successfully',
      data: updatedSubmission
    });

  } catch (error) {
    console.error('Error updating submission:', error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// @desc    Create a test user
const createTestUser = async (req, res) => {
  try {
    const testUser = await User.create({
      clerkId: 'test_user_clerk_id_' + Date.now(),
      email: 'testuser' + Date.now() + '@example.com',
      firstName: 'Test',
    });
    res.status(201).json({ success: true, data: testUser });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error creating test user' });
  }
};

// @desc    Create a test approver
const createTestApprover = async (req, res) => {
  try {
    const testApprover = await Approver.create({
      clerkId: 'test_approver_clerk_id_' + Date.now(),
      name: 'John Approver',
      municipality: 'Nagpur Municipal Corporation',
      department: 'Sanitation'
    });
    res.status(201).json({ success: true, data: testApprover });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error creating test approver' });
  }
};

export {
  getSubmissions,
  createSubmission,
  getSubmissionById,
  updateSubmissionStatus,
  createTestUser,
  createTestApprover
};