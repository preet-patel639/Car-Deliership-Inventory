import express, { Application } from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.routes';
import vehicleRoutes from './routes/vehicle.routes';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

export const createApp = (): Application => {
  const app = express();

  app.use(cors());
  app.options('*', cors());
  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  app.get('/api', (_req, res) => {
    res.status(200).json({
      message: 'Car Dealership Inventory API is running. Use /api/auth/register or /api/auth/login.'
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/vehicles', vehicleRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
