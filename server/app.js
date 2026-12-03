import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import { errorHandler } from './middleware/errorHandler.js';
import packageRoutes from './routes/packages.js';
import bookingRoutes from './routes/bookings.js';
import authRoutes from './routes/auth.js';
import paymentRoutes from './routes/payments.js';
import enquiryRoutes from './routes/enquiries.js';
import vehicleRoutes from './routes/vehicles.js';
import adminRoutes from './routes/admin.js';

const app = express();
const port = Number(process.env.PORT || 5000);

const allowedOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

if (process.env.NODE_ENV !== 'production') {
  for (const origin of [
    'http://localhost:5173',
    'http://localhost:5174',
    'http://127.0.0.1:5173',
    'http://127.0.0.1:5174',
  ]) {
    if (!allowedOrigins.includes(origin)) allowedOrigins.push(origin);
  }
}

app.use(helmet());
app.use(
  cors({
    credentials: true,
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error('Origin is not allowed by CORS'));
    },
  }),
);
app.use(express.json({ limit: '1mb' }));
app.use(
  '/api',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
  }),
);

app.get('/api/v1/health', (_request, response) => {
  response.json({
    status: 'ok',
    service: 'nathkrupa-travels-api',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

app.use('/api/v1/packages', packageRoutes);
app.use('/api/v1/bookings', bookingRoutes);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/payments', paymentRoutes);
app.use('/api/v1/enquiries', enquiryRoutes);
app.use('/api/v1/vehicles', vehicleRoutes);
app.use('/api/v1/admin', adminRoutes);

app.use('/api/v1', (_request, response) => {
  response.status(404).json({
    success: false,
    message: 'API route not found',
  });
});

app.use(errorHandler);

export async function connectDatabase() {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error('MONGO_URI is required');
  }
  await mongoose.connect(mongoUri);
  return mongoose.connection;
}

export default app;

if (process.env.VERCEL !== '1') {
  const required = ['MONGO_URI', 'JWT_SECRET', 'JWT_REFRESH_SECRET'];
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    console.error(`Missing required environment variables: ${missing.join(', ')}`);
  }

  connectDatabase()
    .then(() => {
      app.listen(port, () => {
        console.log(`API listening on port ${port}`);
      });
    })
    .catch((error) => {
      console.error('Failed to start API:', error.message);
      process.exitCode = 1;
    });
}

