/**
 * Rate Limiting Middleware
 * 
 * Protects API endpoints from abuse:
 * - General API rate limiting
 * - Strict limits for expensive operations (AI, search)
 * - IP-based tracking
 */

import rateLimit from 'express-rate-limit';
import { logger } from '../utils/logger.js';

/**
 * General API rate limiter
 * 100 requests per 15 minutes per IP
 */
export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: {
    status: 'error',
    message: 'Too many requests, please try again later.',
  },
  standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
  legacyHeaders: false, // Disable `X-RateLimit-*` headers
  handler: (req, res) => {
    logger.warn('Rate limit exceeded', {
      ip: req.ip,
      url: req.originalUrl,
    });
    res.status(429).json({
      status: 'error',
      message: 'Too many requests, please try again later.',
    });
  },
});

/**
 * AI operations rate limiter (classification, RAG)
 * 20 requests per minute per IP
 */
export const aiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 20,
  message: {
    status: 'error',
    message: 'Too many AI requests, please slow down.',
  },
  skipSuccessfulRequests: false,
  handler: (req, res) => {
    logger.warn('AI rate limit exceeded', {
      ip: req.ip,
      url: req.originalUrl,
    });
    res.status(429).json({
      status: 'error',
      message: 'Too many AI requests, please slow down.',
    });
  },
});

/**
 * Search operations rate limiter
 * 30 requests per minute per IP
 */
export const searchLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30,
  message: {
    status: 'error',
    message: 'Too many search requests, please slow down.',
  },
});

/**
 * Authentication rate limiter (if auth is added)
 * 5 attempts per 15 minutes per IP
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: {
    status: 'error',
    message: 'Too many authentication attempts, please try again later.',
  },
  skipSuccessfulRequests: true, // Don't count successful logins
});

export default {
  generalLimiter,
  aiLimiter,
  searchLimiter,
  authLimiter,
};

