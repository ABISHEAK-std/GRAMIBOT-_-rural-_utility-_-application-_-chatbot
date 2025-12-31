import express from 'express';
import {
  getSubmissions,
  createSubmission,
  getSubmissionById,
  updateSubmissionStatus,
  createTestUser,
  createTestApprover
} from '../controllers/submissionController.js';

// Import your new middleware
import { clerkAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

// Routes for getting all and creating new submissions
router.route('/')
  .get(clerkAuth, getSubmissions) // Protected: Must be a logged-in user
  .post(clerkAuth, createSubmission);        // Protected: Must be a logged-in user

// Routes for getting a single and updating a single submission
router.route('/:id')
  .get(clerkAuth, getSubmissionById)    // Protected: Must be a logged-in user
  .put(clerkAuth, updateSubmissionStatus); // Protected: Must be a logged-in user

// Test routes remain unprotected for easy testing
router.post('/test-user', createTestUser);
router.post('/test-approver', createTestApprover);

// Test route to check if endpoint is accessible
router.get('/test/set-role', (req, res) => {
  res.json({ 
    success: true, 
    message: 'Role setting endpoint is accessible',
    method: 'GET',
    note: 'Use POST to set roles'
  });
});

// Test route to set user role (for development/testing purposes)
router.post('/test/set-role', async (req, res) => {
  try {
    console.log('Role setting endpoint hit:', req.body);
    
    const { role, userId } = req.body;
    
    if (!['citizen', 'approver'].includes(role)) {
      console.log('Invalid role provided:', role);
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid role. Must be "citizen" or "approver"' 
      });
    }
    
    // For testing purposes, we'll accept a userId from the request body
    // In a real app, this would come from the authenticated user
    const testUserId = userId || 'test_user_' + Date.now();
    
    console.log('Setting role:', role, 'for user:', testUserId);
    
    // In a real app, you would update the user's role in your database
    // For now, we'll just return success
    res.status(200).json({ 
      success: true, 
      message: `Role set to ${role} for user ${testUserId}`,
      data: { userId: testUserId, role }
    });
  } catch (error) {
    console.error('Error setting user role:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error setting user role' 
    });
  }
});

export default router;