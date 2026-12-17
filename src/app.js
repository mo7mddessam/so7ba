import express from 'express';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import groupRoutes from './routes/groupRoutes.js';
import prayerRoutes from './routes/prayerRoutes.js';
import leaderboardRoutes from './routes/leaderboardRoutes.js';
import { errorHandler } from './middlewares/errorMiddleware.js';
import naflRoutes from './routes/naflRoutes.js';
import treeRoutes from './routes/treeRoutes.js';
import streakRoutes from './routes/streakRoutes.js';

const app = express();
app.use(express.json());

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
app.use(errorHandler);

export default app;
