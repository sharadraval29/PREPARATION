import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';

// Load environment configurations from .env when running locally
dotenv.config();

const app = express();

// Apply global middlewares
app.use(cors());
app.use(express.json());

// Server health check routes
const healthHandler = (req, res) => {
  res.status(200).json({
    success: true,
    message: 'GEP Authentication Service is healthy and active',
    dbConfigured: Boolean(process.env.MONGO_URI),
  });
};
app.get('/health', healthHandler);
app.get('/api/health', healthHandler);

// Ensure MongoDB connection before auth routes execute
app.use('/api/auth', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error(`[Database Error] ${error.message}`);
    res.status(503).json({
      success: false,
      message: process.env.MONGO_URI
        ? 'Database connection failed. Please try again later.'
        : 'Database is not configured yet. Add MONGO_URI (MongoDB Atlas) in Vercel Environment Variables.',
    });
  }
}, authRoutes);

// Fallback Route Not Found handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Endpoint not found' });
});

// Express error logger
app.use((err, req, res, next) => {
  console.error(`[Server System Error] ${err.stack}`);
  res.status(500).json({ success: false, message: 'A critical internal server error occurred' });
});

// Start standalone listener only outside Vercel serverless runtime
if (!process.env.VERCEL) {
  connectDB().catch((error) => {
    console.error(`[Database Error] Connection failed: ${error.message}`);
    process.exit(1);
  });

  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`[Server] GEP Auth Service listening on port ${PORT}`);
  });
}

export default app;
