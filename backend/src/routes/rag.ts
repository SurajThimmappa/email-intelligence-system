import { Router, Request, Response } from 'express';
import { ragService } from '../services/ragService.js';
import { productKnowledge } from '../data/productKnowledge.js';

const router = Router();

/**
 * Get RAG service status
 */
router.get('/status', (req: Request, res: Response) => {
  try {
    const stats = ragService.getStatistics();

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
 * Suggest reply for an email
 */
router.post('/suggest-reply', async (req: Request, res: Response) => {
  try {
    if (!ragService.isServiceInitialized()) {
      return res.status(503).json({
        status: 'error',
        message: 'RAG Service not initialized. Check if ChromaDB is running.',
      });
    }

    const { subject, body, from } = req.body;

    if (!subject || !body) {
      return res.status(400).json({
        status: 'error',
        message: 'Subject and body are required',
      });
    }

    console.log(`\n🔮 Suggesting reply for email from: ${from}`);
    console.log(`   Subject: ${subject}`);

    const suggestion = await ragService.suggestReply(
      subject,
      body,
      from || 'unknown@example.com'
    );

    console.log(`   ✅ Generated reply (confidence: ${Math.round(suggestion.confidence * 100)}%)\n`);

    res.json({
      status: 'success',
      suggestion,
    });
  } catch (error) {
    console.error('Error suggesting reply:', error);
    res.status(500).json({
      status: 'error',
      message: error instanceof Error ? error.message : 'Failed to suggest reply',
    });
  }
});

/**
 * Search knowledge base
 */
router.post('/search', async (req: Request, res: Response) => {
  try {
    if (!ragService.isServiceInitialized()) {
      return res.status(503).json({
        status: 'error',
        message: 'RAG Service not initialized',
      });
    }

    const { query, limit = 5 } = req.body;

    if (!query) {
      return res.status(400).json({
        status: 'error',
        message: 'Query is required',
      });
    }

    const results = await ragService.searchKnowledgeBase(query, limit);

    res.json({
      status: 'success',
      results,
      count: results.length,
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error instanceof Error ? error.message : 'Search failed',
    });
  }
});

/**
 * Load product knowledge base
 */
router.post('/load-knowledge', async (req: Request, res: Response) => {
  try {
    if (!ragService.isServiceInitialized()) {
      return res.status(503).json({
        status: 'error',
        message: 'RAG Service not initialized',
      });
    }

    console.log('\n📚 Loading product knowledge base...');

    const count = await ragService.addDocuments(productKnowledge);

    console.log(`✅ Loaded ${count} documents\n`);

    res.json({
      status: 'success',
      message: `Loaded ${count} documents into knowledge base`,
      count,
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error instanceof Error ? error.message : 'Failed to load knowledge',
    });
  }
});

/**
 * Clear knowledge base
 */
router.delete('/knowledge', async (req: Request, res: Response) => {
  try {
    if (!ragService.isServiceInitialized()) {
      return res.status(503).json({
        status: 'error',
        message: 'RAG Service not initialized',
      });
    }

    await ragService.clearKnowledgeBase();

    res.json({
      status: 'success',
      message: 'Knowledge base cleared',
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error instanceof Error ? error.message : 'Failed to clear knowledge base',
    });
  }
});

export default router;

