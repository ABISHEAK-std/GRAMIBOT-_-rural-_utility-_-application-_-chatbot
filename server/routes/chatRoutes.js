// server/routes/chatRoutes.js
import express from 'express';
import { handleChatMessage } from '../controllers/chatController.js';
import { clerkAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

// This route will be protected, only logged-in users can chat.
router.route('/').post(clerkAuth, handleChatMessage);

export default router;