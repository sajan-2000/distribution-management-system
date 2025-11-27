import express from 'express';
import cors from 'cors';
import config from './config/env.js';
import { errorHandler, notFound } from './middlewares/errorMiddleware.js';
import routes from './routes/index.js';

const app = express();

app.use(cors({
  origin: config.clientUrl,
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.use('/api', routes);

app.use(notFound);
app.use(errorHandler);

export default app;