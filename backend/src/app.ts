import express from 'express';
import cors from 'cors';
import { authRouter } from './routes/auth.routes';
import { jobsRouter } from './routes/jobs.routes';
import { queuesRouter } from './routes/queues.routes';
import { errorHandler } from './middleware/errorHandler';
import { config } from './config';

export const app = express();

app.use(
  cors({
    origin: config.frontendUrl,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
);

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRouter);
app.use('/api/jobs', jobsRouter);
app.use('/api/queues', queuesRouter);

app.use(errorHandler);
