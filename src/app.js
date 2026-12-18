import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { globalLimiter } from './middlewares/rateLimiters.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import groupRoutes from './routes/groupRoutes.js';
import prayerRoutes from './routes/prayerRoutes.js';
import leaderboardRoutes from './routes/leaderboardRoutes.js';
import naflRoutes from './routes/naflRoutes.js';
import treeRoutes from './routes/treeRoutes.js';
import streakRoutes from './routes/streakRoutes.js';
import { errorHandler } from './middlewares/errorMiddleware.js';
import notificationRoutes from './routes/notificationRoutes.js';

const app = express();

if (process.env.VERCEL) app.set('trust proxy', 1);

const origins = (process.env.CLIENT_URL ?? 'http://localhost:5173')
  .split(',')
  .map((url) => url.trim());

app.use(helmet());
app.use(cors({ origin: origins }));
app.use(globalLimiter);
app.use(express.json({ limit: '10kb' }));

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/auth', authRoutes);
app.use('/users', userRoutes);
app.use('/groups', groupRoutes);
app.use('/prayers', prayerRoutes);
app.use('/leaderboard', leaderboardRoutes);
app.use('/nawafil', naflRoutes);
app.use('/trees', treeRoutes);
app.use('/streak', streakRoutes);
app.use('/notifications', notificationRoutes);
app.use(errorHandler);
export default app;
