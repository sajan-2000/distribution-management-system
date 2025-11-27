import app from './app.js';
import config from './config/env.js';
import connectDB from './config/db.js';
import logger from './utils/logger.js';
import { seedAdmin } from "./config/seedAdmin.js";


const PORT = config.port || 5000;

await connectDB();
await seedAdmin();


app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
  logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

process.on('unhandledRejection', (err) => {
  logger.error(`Unhandled Rejection: ${err.message}`);
  process.exit(1);
});


process.on('uncaughtException', (err) => {
  logger.error(`Uncaught Exception: ${err.message}`);
  process.exit(1);
});

const gracefulShutdown = () => {
  logger.info('Received kill signal, shutting down gracefully');
  process.exit(0);
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);