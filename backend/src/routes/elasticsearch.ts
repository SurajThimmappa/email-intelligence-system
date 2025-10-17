import { Router, Request, Response } from 'express';
import { elasticsearchClient, testElasticsearchConnection } from '../config/elasticsearch.js';

const router = Router();

/**
 * Test Elasticsearch connection
 */
router.get('/test', async (req: Request, res: Response) => {
  try {
    const isConnected = await testElasticsearchConnection();
    
    if (isConnected) {
      res.json({ 
        status: 'success', 
        message: 'Elasticsearch is connected' 
      });
    } else {
      res.status(500).json({ 
        status: 'error', 
        message: 'Elasticsearch connection failed' 
      });
    }
  } catch (error) {
    res.status(500).json({ 
      status: 'error', 
      message: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
});

/**
 * Search documents in Elasticsearch
 */
router.post('/search', async (req: Request, res: Response) => {
  try {
    const { index, query } = req.body;
    
    if (!index || !query) {
      return res.status(400).json({ 
        error: 'Index and query are required' 
      });
    }

    const result = await elasticsearchClient.search({
      index,
      body: {
        query: {
          match: query,
        },
      },
    });

    res.json({
      total: result.hits.total,
      hits: result.hits.hits,
    });
  } catch (error) {
    res.status(500).json({ 
      error: error instanceof Error ? error.message : 'Search failed' 
    });
  }
});

/**
 * Index a document
 */
router.post('/index', async (req: Request, res: Response) => {
  try {
    const { index, document } = req.body;
    
    if (!index || !document) {
      return res.status(400).json({ 
        error: 'Index and document are required' 
      });
    }

    const result = await elasticsearchClient.index({
      index,
      document,
    });

    res.status(201).json({
      status: 'success',
      id: result._id,
      result: result.result,
    });
  } catch (error) {
    res.status(500).json({ 
      error: error instanceof Error ? error.message : 'Indexing failed' 
    });
  }
});

export default router;

