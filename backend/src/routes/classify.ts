import { Router, Request, Response } from 'express';
import { aiService, EmailCategory } from '../services/aiService.js';
import { emailService } from '../services/emailService.js';
import { elasticsearchService } from '../services/elasticsearchService.js';

const router = Router();

/**
 * Get AI service status
 */
router.get('/status', (_req: Request, res: Response) => {
  try {
    const stats = aiService.getStatistics();

    res.json({
      status: 'success',
      ...stats,
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * Classify a single email by text
 */
router.post('/text', async (req: Request, res: Response) => {
  try {
    if (!aiService.isServiceInitialized()) {
      return res.status(503).json({
        status: 'error',
        message: 'AI Service not initialized. Please configure OPENAI_API_KEY or GEMINI_API_KEY',
      });
    }

    const { subject, from, body } = req.body;

    if (!subject || !from) {
      return res.status(400).json({
        status: 'error',
        message: 'Subject and from fields are required',
      });
    }

    const result = await aiService.classifyText(subject, from, body);

    return res.json({
      status: 'success',
      classification: result,
    });
  } catch (error) {
    return res.status(500).json({
      status: 'error',
      message: error instanceof Error ? error.message : 'Classification failed',
    });
  }
});

/**
 * Classify an email from a specific account
 */
router.post('/email/:accountId/:uid', async (req: Request, res: Response) => {
  try {
    if (!aiService.isServiceInitialized()) {
      return res.status(503).json({
        status: 'error',
        message: 'AI Service not initialized',
      });
    }

    if (!emailService.isServiceInitialized()) {
      return res.status(503).json({
        status: 'error',
        message: 'Email Service not initialized',
      });
    }

    const { accountId, uid } = req.params;

    // Fetch the email
    const emails = await emailService.fetchLast30Days(accountId);
    const email = emails.find(e => e.uid === Number(uid));

    if (!email) {
      return res.status(404).json({
        status: 'error',
        message: 'Email not found',
      });
    }

    // Classify the email
    const classification = await aiService.classifyEmail(email);

    // Update in Elasticsearch if available
    if (elasticsearchService.isServiceConnected()) {
      await elasticsearchService.updateClassification(
        accountId,
        Number(uid),
        {
          category: classification.category,
          confidence: classification.confidence,
          reasoning: classification.reasoning,
          classifiedAt: classification.timestamp,
        }
      );
    }

    return res.json({
      status: 'success',
      email: {
        uid: email.uid,
        subject: email.envelope.subject,
        from: email.envelope.from[0]?.address,
      },
      classification,
    });
  } catch (error) {
    return res.status(500).json({
      status: 'error',
      message: error instanceof Error ? error.message : 'Classification failed',
    });
  }
});

/**
 * Batch classify emails from an account
 */
router.post('/batch/:accountId', async (req: Request, res: Response) => {
  try {
    if (!aiService.isServiceInitialized()) {
      return res.status(503).json({
        status: 'error',
        message: 'AI Service not initialized',
      });
    }

    if (!emailService.isServiceInitialized()) {
      return res.status(503).json({
        status: 'error',
        message: 'Email Service not initialized',
      });
    }

    const { accountId } = req.params;
    const limit = Number(req.query.limit) || 50;

    // Fetch emails
    const emails = await emailService.fetchLast30Days(accountId);
    const emailsToClassify = emails.slice(0, limit);

    console.log(`Classifying ${emailsToClassify.length} emails for ${accountId}...`);

    // Classify in batch
    const classifications = await aiService.classifyBatch(emailsToClassify);

    // Update in Elasticsearch if available
    if (elasticsearchService.isServiceConnected()) {
      let updateCount = 0;
      for (const [uid, classification] of classifications) {
        try {
          await elasticsearchService.updateClassification(
            accountId,
            uid,
            {
              category: classification.category,
              confidence: classification.confidence,
              reasoning: classification.reasoning,
              classifiedAt: classification.timestamp,
            }
          );
          updateCount++;
        } catch (error) {
          console.error(`Failed to update classification for ${uid}:`, error);
        }
      }
      console.log(`Updated ${updateCount} email classifications in Elasticsearch`);
    }

    return res.json({
      status: 'success',
      accountId,
      total: emailsToClassify.length,
      classifications: Array.from(classifications.entries()).map(([uid, classification]) => ({
        uid,
        category: classification.category,
        confidence: classification.confidence,
      })),
    });
  } catch (error) {
    return res.status(500).json({
      status: 'error',
      message: error instanceof Error ? error.message : 'Batch classification failed',
    });
  }
});

/**
 * Get classification categories
 */
router.get('/categories', (_req: Request, res: Response) => {
  res.json({
    status: 'success',
    categories: Object.values(EmailCategory),
  });
});

export default router;

