import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './config/db.js';

// Import your route files
import submissionRoutes from './routes/submissionRoutes.js';
import chatRoutes from './routes/chatRoutes.js';

// Load environment variables and connect to the database
dotenv.config();
connectDB();

const app = express();

// Middleware Setup
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5173', 'http://localhost:4028'], 
  credentials: true
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// API Routes
app.get('/', (req, res) => {
  res.send('GRAMIBOT API is running...');
});

app.use('/api/submissions', submissionRoutes);
app.use('/api/chat', chatRoutes);

// Generic error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong on the server!' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));