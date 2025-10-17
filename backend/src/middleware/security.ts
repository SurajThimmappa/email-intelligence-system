/**
 * Security Middleware
 * 
 * Implements security best practices:
 * - Helmet for HTTP headers
 * - CORS configuration
 * - Request sanitization
 */

import helmet from 'helmet';
import cors from 'cors';

/**
 * Helmet configuration
 * Sets various HTTP headers for security
 */
export const helmetConfig = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", 'data:', 'https:'],
    },
  },
  hsts: {
    maxAge: 31536000, // 1 year
    includeSubDomains: true,
    preload: true,
  },
});

/**
 * CORS configuration
 */
export const corsConfig = cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000', 'http://localhost:3001'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  maxAge: 86400, // 24 hours
});

/**
 * Request sanitization
 * Prevents XSS attacks
 */
export const sanitizeRequest = (req: any, res: any, next: any) => {
  // Basic sanitization (in production, use express-mongo-sanitize, xss-clean, etc.)
  if (req.body) {
    req.body = sanitizeObject(req.body);
  }
  if (req.query) {
    req.query = sanitizeObject(req.query);
  }
  if (req.params) {
    req.params = sanitizeObject(req.params);
  }
  next();
};

/**
 * Sanitize object recursively
 */
const sanitizeObject = (obj: any): any => {
  if (typeof obj !== 'object' || obj === null) {
    return obj;
  }
  
  const sanitized: any = Array.isArray(obj) ? [] : {};
  
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      // Remove potential MongoDB operators
      if (key.startsWith('$')) {
        continue;
      }
      
      const value = obj[key];
      
      if (typeof value === 'string') {
        // Basic XSS prevention
        sanitized[key] = value
          .replace(/[<>]/g, '')
          .trim();
      } else if (typeof value === 'object') {
        sanitized[key] = sanitizeObject(value);
      } else {
        sanitized[key] = value;
      }
    }
  }
  
  return sanitized;
};

export default {
  helmetConfig,
  corsConfig,
  sanitizeRequest,
};

