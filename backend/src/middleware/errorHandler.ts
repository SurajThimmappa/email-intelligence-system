/**
 * Error Handling Middleware
 * 
 * Centralized error handling for the application:
 * - Custom error classes
 * - Error response formatting
 * - Error logging
 * - Production vs Development responses
 */

import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger.js';

/**
 * Custom Error Classes
 */
export class AppError extends Error {
  statusCode: number;
  isOperational: boolean;
  
  constructor(message: string, statusCode: number = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    
    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(message, 400);
  }
}

export class AuthenticationError extends AppError {
  constructor(message: string = 'Authentication failed') {
    super(message, 401);
  }
}

export class AuthorizationError extends AppError {
  constructor(message: string = 'Access denied') {
    super(message, 403);
  }
}

export class NotFoundError extends AppError {
  constructor(message: string = 'Resource not found') {
    super(message, 404);
  }
}

export class ConflictError extends AppError {
  constructor(message: string = 'Resource conflict') {
    super(message, 409);
  }
}

export class RateLimitError extends AppError {
  constructor(message: string = 'Too many requests') {
    super(message, 429);
  }
}

export class ServiceUnavailableError extends AppError {
  constructor(message: string = 'Service temporarily unavailable') {
    super(message, 503);
  }
}

/**
 * Error Response Interface
 */
interface ErrorResponse {
  status: 'error';
  statusCode: number;
  message: string;
  stack?: string;
  details?: any;
}

/**
 * Format error response
 */
const formatErrorResponse = (err: any, includeStack: boolean = false): ErrorResponse => {
  const response: ErrorResponse = {
    status: 'error',
    statusCode: err.statusCode || 500,
    message: err.message || 'Internal server error',
  };
  
  // Include stack trace in development
  if (includeStack && err.stack) {
    response.stack = err.stack;
  }
  
  // Include additional details if available
  if (err.details) {
    response.details = err.details;
  }
  
  return response;
};

/**
 * Main Error Handler Middleware
 */
export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // Default to 500 if no statusCode
  const statusCode = (err as AppError).statusCode || 500;
  const isOperational = (err as AppError).isOperational || false;
  
  // Log error
  if (statusCode >= 500) {
    logger.error('Server Error:', {
      message: err.message,
      stack: err.stack,
      url: req.originalUrl,
      method: req.method,
      ip: req.ip,
      userAgent: req.get('user-agent'),
    });
  } else {
    logger.warn('Client Error:', {
      message: err.message,
      statusCode,
      url: req.originalUrl,
      method: req.method,
    });
  }
  
  // Send error response
  const isDevelopment = process.env.NODE_ENV === 'development';
  const errorResponse = formatErrorResponse(err, isDevelopment);
  
  res.status(statusCode).json(errorResponse);
};

/**
 * 404 Not Found Handler
 */
export const notFoundHandler = (req: Request, res: Response, next: NextFunction) => {
  const error = new NotFoundError(`Cannot ${req.method} ${req.originalUrl}`);
  next(error);
};

/**
 * Async Handler Wrapper
 * Wraps async route handlers to catch errors
 */
export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * Validation Error Handler (for express-validator)
 */
export const handleValidationErrors = (req: Request, res: Response, next: NextFunction) => {
  // This can be used with express-validator
  // For now, just pass through
  next();
};

/**
 * Handle Unhandled Promise Rejections
 */
export const handleUnhandledRejection = () => {
  process.on('unhandledRejection', (reason: any, promise: Promise<any>) => {
    logger.error('Unhandled Rejection:', {
      reason: reason?.message || reason,
      stack: reason?.stack,
    });
    
    // Don't exit in production, just log
    if (process.env.NODE_ENV === 'development') {
      console.error('Unhandled Rejection at:', promise);
      process.exit(1);
    }
  });
};

/**
 * Handle Uncaught Exceptions
 */
export const handleUncaughtException = () => {
  process.on('uncaughtException', (error: Error) => {
    logger.error('Uncaught Exception:', {
      message: error.message,
      stack: error.stack,
    });
    
    // Exit on uncaught exception
    console.error('Uncaught Exception:', error);
    process.exit(1);
  });
};

/**
 * Graceful Shutdown Handler
 */
export const setupGracefulShutdown = (server: any, cleanup: () => Promise<void>) => {
  const shutdown = async (signal: string) => {
    logger.info(`${signal} received. Starting graceful shutdown...`);
    
    // Stop accepting new connections
    server.close(async () => {
      logger.info('HTTP server closed');
      
      try {
        // Run cleanup tasks
        await cleanup();
        logger.info('Cleanup completed');
        process.exit(0);
      } catch (error) {
        logger.error('Error during cleanup:', error);
        process.exit(1);
      }
    });
    
    // Force shutdown after 30 seconds
    setTimeout(() => {
      logger.error('Forced shutdown after timeout');
      process.exit(1);
    }, 30000);
  };
  
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
};

export default errorHandler;

