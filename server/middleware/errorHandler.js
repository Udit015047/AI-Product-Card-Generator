import { env } from '../config/env.js';

/**
 * Centralized server error handling middleware.
 * Prevents system details, paths, and stack traces from leaking to the client in production.
 */
export function errorHandler(err, req, res, next) {
  console.error('\x1b[31m%s\x1b[0m', `[Server Error Exception]: ${err.stack || err.message}`);

  const statusCode = err.statusCode || 500;
  const clientMessage = err.message || 'Internal Server Error';

  res.status(statusCode).json({
    success: false,
    message: clientMessage,
    // Provide diagnostic trace only in local developer setups
    ...(env.nodeEnv === 'development' && { stack: err.stack })
  });
}
