// server/middleware/authMiddleware.js
import { Clerk } from '@clerk/clerk-sdk-node';
import 'dotenv/config';

const clerk = Clerk({ secretKey: process.env.CLERK_SECRET_KEY });

// Middleware to verify the user is authenticated
export const clerkAuth = (req, res, next) => {
  // The session token is sent in the Authorization header
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Unauthorized: No token provided' });
  }

  clerk.verifyToken(token)
    .then(decodedToken => {
      // Attach the authenticated user's data to the request object
      req.auth = decodedToken; 
      next(); // Proceed to the next middleware or controller
    })
    .catch(error => {
      res.status(401).json({ error: 'Unauthorized: Invalid token' });
    });
};

// Optional middleware to check if the user has the 'approver' role
export const isApprover = (req, res, next) => {
  // This middleware MUST run after clerkAuth
  const userRole = req.auth?.claims?.metadata?.role;

  if (userRole === 'approver') {
    next(); // User is an approver, proceed
  } else {
    // User is not an approver, deny access
    return res.status(403).json({ error: 'Forbidden: Access denied' });
  }
};