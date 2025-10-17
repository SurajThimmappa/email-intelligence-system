// Load environment variables FIRST before any imports
import dotenv from 'dotenv';
dotenv.config();

import express, { Request, Response } from 'express';
import healthRoutes from './routes/health.js';
import apiRoutes from './routes/api.js';
import emailRoutes from './routes/email.js';
import emailServiceRoutes from './routes/emailService.js';
import searchRoutes from './routes/search.js';
import emailsRoutes from './routes/emails.js';
import classifyRoutes from './routes/classify.js';
import notificationsRoutes from './routes/notifications.js';
import ragRoutes from './routes/rag.js';
import { emailService } from './services/emailService.js';
import { elasticsearchService } from './services/elasticsearchService.js';
import { aiService } from './services/aiService.js';
import { notificationService } from './services/notificationService.js';
import { ragService } from './services/ragService.js';
import { productKnowledge } from './data/productKnowledge.js';

// Import middleware
import { logger, requestLogger } from './utils/logger.js';
import { 
  errorHandler, 
  notFoundHandler,
  handleUncaughtException,
  handleUnhandledRejection,
  setupGracefulShutdown 
} from './middleware/errorHandler.js';
import { helmetConfig, corsConfig, sanitizeRequest } from './middleware/security.js';
import { generalLimiter, aiLimiter, searchLimiter } from './middleware/rateLimiter.js';

// Handle uncaught exceptions and rejections
handleUncaughtException();
handleUnhandledRejection();

const app = express();
const PORT = process.env.PORT || 4000;

// Security Middleware
app.use(helmetConfig);
app.use(corsConfig);
app.use(sanitizeRequest);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging
app.use(requestLogger);

// Rate limiting (general)
app.use(generalLimiter);

// Routes
app.get('/', (_req: Request, res: Response) => {
  res.json({
    message: 'Welcome to the API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      api: '/api',
    },
  });
});

app.use('/health', healthRoutes);
app.use('/api', apiRoutes);
app.use('/api/email', emailRoutes);
app.use('/api/emails', emailServiceRoutes);
app.use('/api/search', searchLimiter, searchRoutes); // Rate limited
app.use('/api/classify', aiLimiter, classifyRoutes); // Rate limited
app.use('/api/notifications', notificationsRoutes);
app.use('/api/rag', aiLimiter, ragRoutes); // Rate limited
app.use('/emails', emailsRoutes);

// 404 handler
app.use(notFoundHandler);

// Error handling middleware
app.use(errorHandler);

// Initialize RAG Service
const initializeRAG = async () => {
  try {
    await ragService.initialize();
    
    // Auto-load product knowledge if collection is empty
    const stats = ragService.getStatistics();
    if (stats.documentCount === 0) {
      logger.info('Loading product knowledge base...');
      const count = await ragService.addDocuments(productKnowledge);
      logger.info(`Loaded ${count} documents into knowledge base`);
    }
  } catch (error) {
    logger.warn('RAG Service not available', { error: (error as Error).message });
    logger.info('Reply suggestions will not be available. To enable: docker run -p 8000:8000 chromadb/chroma');
  }
};

// Initialize Notification Service
const initializeNotifications = async () => {
  try {
    await notificationService.initialize();
  } catch (error) {
    logger.warn('Notification Service error', { error: (error as Error).message });
  }
};

// Initialize AI Service
const initializeAI = async () => {
  try {
    await aiService.initialize();
  } catch (error) {
    logger.warn('AI Service not available', { error: (error as Error).message });
    logger.info('Emails will not be auto-classified');
  }
};

// Initialize Elasticsearch Service
const initializeElasticsearch = async () => {
  try {
    await elasticsearchService.initialize();
    
    // Setup event listeners
    elasticsearchService.on('emailIndexed', (data) => {
      logger.debug('Email indexed', { subject: data.email.subject });
    });

    elasticsearchService.on('bulkIndexed', (data) => {
      logger.info('Bulk indexed emails', { successful: data.successful, total: data.total });
    });

  } catch (error) {
    logger.warn('Elasticsearch not available', { error: (error as Error).message });
    logger.info('Email service will work without search capabilities');
  }
};

// Initialize Email Service
const initializeEmailService = async () => {
  try {
    await emailService.initialize();
    
    // Setup event listeners for real-time email notifications
    emailService.on('newEmail', async (email) => {
      console.log(`\n📧 NEW EMAIL RECEIVED`);
      console.log(`   Account: ${email.accountName}`);
      console.log(`   From: ${email.envelope.from[0]?.name || email.envelope.from[0]?.address}`);
      console.log(`   Subject: ${email.envelope.subject}`);
      console.log(`   Date: ${email.envelope.date.toLocaleString()}`);
      console.log(`   Read: ${email.isRead ? 'Yes' : 'No'}\n`);

      // Auto-classify and index new emails
      if (aiService.isServiceInitialized()) {
        try {
          const classification = await aiService.classifyEmail(email);
          console.log(`   🤖 Classified as: ${classification.category} (${Math.round(classification.confidence * 100)}%)`);
          
          // Index to Elasticsearch with classification
          if (elasticsearchService.isServiceConnected()) {
            await elasticsearchService.indexEmail(email, 'INBOX', {
              category: classification.category,
              confidence: classification.confidence,
              reasoning: classification.reasoning,
              classifiedAt: classification.timestamp,
            });
            console.log(`   🔍 Email indexed to Elasticsearch`);
          }

          // Send notifications if email is classified as "Interested"
          if (classification.category === 'Interested' && notificationService.isServiceInitialized()) {
            await notificationService.notifyInterestedEmail(email, classification);
          }

          console.log(); // Empty line for better readability
        } catch (error) {
          console.error('   ⚠️  Failed to classify/index email:', (error as Error).message);
        }
      } else if (elasticsearchService.isServiceConnected()) {
        // Index without classification if AI is not available
        try {
          await elasticsearchService.indexEmail(email);
          console.log(`   🔍 Email indexed to Elasticsearch\n`);
        } catch (error) {
          console.error('   ⚠️  Failed to index email:', (error as Error).message);
        }
      }
    });

    emailService.on('accountConnected', (data) => {
      console.log(`✅ Account connected: ${data.accountName}`);
    });

    emailService.on('accountDisconnected', (data) => {
      console.log(`❌ Account disconnected: ${data.accountName}`);
    });

    emailService.on('error', (data) => {
      console.error(`⚠️  Error on ${data.accountName}:`, data.error.message);
    });

    emailService.on('emailsFetched', async (data) => {
      console.log(`📥 Fetched ${data.count} email(s) from ${data.accountName}`);

      // Auto-index fetched emails to Elasticsearch
      if (elasticsearchService.isServiceConnected() && data.count > 0) {
        console.log(`   🔍 Indexing to Elasticsearch...`);
      }
    });

    emailService.on('idleStarted', (data) => {
      console.log(`🔄 IDLE mode started: ${data.accountName}`);
    });

    emailService.on('initialized', async (data) => {
      console.log(`\n✨ Email Service Ready!`);
      console.log(`   ${data.accountCount} account(s) connected and monitoring for new emails\n`);

      // Index all fetched emails to Elasticsearch
      if (elasticsearchService.isServiceConnected()) {
        console.log(`🔍 Indexing emails to Elasticsearch...\n`);
        try {
          const allEmails = await emailService.fetchAllLast30Days();
          let totalIndexed = 0;

          for (const [_, emails] of allEmails) {
            if (emails.length > 0) {
              const indexed = await elasticsearchService.indexEmails(emails);
              totalIndexed += indexed;
            }
          }

          console.log(`\n✅ Total emails indexed: ${totalIndexed}`);
          console.log(`📊 Elasticsearch search is now available\n`);
        } catch (error) {
          console.error('Failed to index emails:', error);
        }
      }
    });

  } catch (error) {
    console.error('Failed to initialize Email Service:', error);
  }
};

// Graceful shutdown cleanup
const cleanup = async () => {
  logger.info('Running cleanup tasks...');
  await emailService.disconnectAll();
  await elasticsearchService.close();
  logger.info('Cleanup completed');
};

// Start server
const server = app.listen(PORT, async () => {
  logger.info(`Server is running on http://localhost:${PORT}`);
  logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
  logger.info(`Log Level: ${process.env.LOG_LEVEL || 'info'}`);
  
  // Initialize services
  await initializeRAG();
  await initializeNotifications();
  await initializeAI();
  await initializeElasticsearch();
  logger.info('Initializing Email Service...');
  await initializeEmailService();
  
  logger.info('All services initialized successfully');
});

// Setup graceful shutdown
setupGracefulShutdown(server, cleanup);

