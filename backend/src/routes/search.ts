import { Router, Request, Response } from 'express';
import { elasticsearchService } from '../services/elasticsearchService.js';

const router = Router();

/**
 * Get Elasticsearch status
 */
router.get('/status', async (req: Request, res: Response) => {
  try {
    const isConnected = elasticsearchService.isServiceConnected();
    const indexedCount = await elasticsearchService.getIndexedCount();
    const sessionCount = elasticsearchService.getSessionIndexedCount();

    res.json({
      status: 'success',
      connected: isConnected,
      totalIndexed: indexedCount,
      sessionIndexed: sessionCount,
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * Search emails
 */
router.post('/', async (req: Request, res: Response) => {
  try {
    if (!elasticsearchService.isServiceConnected()) {
      return res.status(503).json({
        status: 'error',
        message: 'Elasticsearch not connected',
      });
    }

    const query = req.body;

    // Parse dates if provided as strings
    if (query.startDate) {
      query.startDate = new Date(query.startDate);
    }
    if (query.endDate) {
      query.endDate = new Date(query.endDate);
    }

    const result = await elasticsearchService.search(query);

    res.json({
      status: 'success',
      total: result.total,
      count: result.hits.length,
      took: result.took,
      maxScore: result.maxScore,
      results: result.hits,
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error instanceof Error ? error.message : 'Search failed',
    });
  }
});

/**
 * Search by folder
 */
router.get('/folder/:folder', async (req: Request, res: Response) => {
  try {
    if (!elasticsearchService.isServiceConnected()) {
      return res.status(503).json({
        status: 'error',
        message: 'Elasticsearch not connected',
      });
    }

    const { folder } = req.params;
    const limit = Number(req.query.limit) || 50;

    const result = await elasticsearchService.searchByFolder(folder, limit);

    res.json({
      status: 'success',
      folder,
      total: result.total,
      count: result.hits.length,
      took: result.took,
      results: result.hits,
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error instanceof Error ? error.message : 'Search failed',
    });
  }
});

/**
 * Search by account
 */
router.get('/account/:accountId', async (req: Request, res: Response) => {
  try {
    if (!elasticsearchService.isServiceConnected()) {
      return res.status(503).json({
        status: 'error',
        message: 'Elasticsearch not connected',
      });
    }

    const { accountId } = req.params;
    const limit = Number(req.query.limit) || 50;

    const result = await elasticsearchService.searchByAccount(accountId, limit);

    res.json({
      status: 'success',
      accountId,
      total: result.total,
      count: result.hits.length,
      took: result.took,
      results: result.hits,
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error instanceof Error ? error.message : 'Search failed',
    });
  }
});

/**
 * Search by account and folder
 */
router.get('/account/:accountId/folder/:folder', async (req: Request, res: Response) => {
  try {
    if (!elasticsearchService.isServiceConnected()) {
      return res.status(503).json({
        status: 'error',
        message: 'Elasticsearch not connected',
      });
    }

    const { accountId, folder } = req.params;
    const limit = Number(req.query.limit) || 50;

    const result = await elasticsearchService.searchByAccountAndFolder(
      accountId,
      folder,
      limit
    );

    res.json({
      status: 'success',
      accountId,
      folder,
      total: result.total,
      count: result.hits.length,
      took: result.took,
      results: result.hits,
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error instanceof Error ? error.message : 'Search failed',
    });
  }
});

/**
 * Get email statistics
 */
router.get('/statistics', async (req: Request, res: Response) => {
  try {
    if (!elasticsearchService.isServiceConnected()) {
      return res.status(503).json({
        status: 'error',
        message: 'Elasticsearch not connected',
      });
    }

    const stats = await elasticsearchService.getStatistics();

    res.json({
      status: 'success',
      statistics: stats,
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error instanceof Error ? error.message : 'Failed to get statistics',
    });
  }
});

/**
 * Refresh index
 */
router.post('/refresh', async (req: Request, res: Response) => {
  try {
    if (!elasticsearchService.isServiceConnected()) {
      return res.status(503).json({
        status: 'error',
        message: 'Elasticsearch not connected',
      });
    }

    await elasticsearchService.refresh();

    res.json({
      status: 'success',
      message: 'Index refreshed',
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error instanceof Error ? error.message : 'Refresh failed',
    });
  }
});

export default router;

