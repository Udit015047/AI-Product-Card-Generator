import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import { fileURLToPath } from 'url';
import { env } from './config/env.js';
import geminiRoutes from './routes/gemini.js';
import { errorHandler } from './middleware/errorHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Security headers with tailored Content Security Policy for CDN support
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "https://unpkg.com"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https://unpkg.com"],
      connectSrc: ["'self'"]
    }
  }
}));

// Cross-Origin Resource Sharing
app.use(cors());

// HTTP Request logging
app.use(morgan('dev'));

// Payload parser
app.use(express.json());

// Serve static frontend files
app.use(express.static(path.join(__dirname, '../client')));

// Mount API routing
app.use('/api', geminiRoutes);

// Catch-all route serving static HTML fallback for client routing
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/index.html'));
});

// Centralized error recovery middleware
app.use(errorHandler);

// Launch listener
const server = app.listen(env.port, () => {
  console.log(`\n\x1b[32m%s\x1b[0m`, `=================================================`);
  console.log(`\x1b[32m%s\x1b[0m`, `  AI Product Card Generator Server is ONLINE!`);
  console.log(`\x1b[32m%s\x1b[0m`, `  Local Dashboard: http://localhost:${env.port}`);
  console.log(`\x1b[32m%s\x1b[0m`, `  Run Mode: ${env.nodeEnv}`);
  console.log(`\x1b[32m%s\x1b[0m`, `=================================================\n`);
});

// Graceful process shutdown handler
const shutdown = (signal) => {
  console.log(`\nReceived ${signal}. Shutting down gracefully...`);
  server.close(() => {
    console.log('HTTP listener closed.');
    process.exit(0);
  });

  // Forced shutdown fallback timer
  setTimeout(() => {
    console.error('Forced shutdown due to shutdown timeout.');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
