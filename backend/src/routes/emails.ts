import { Router, Request, Response } from 'express';
import { elasticsearchService } from '../services/elasticsearchService.js';
import { emailService } from '../services/emailService.js';

const router = Router();

/**
 * GET /emails?query=search&account=account1&folder=INBOX&from=sender@email.com
 * 
 * Universal email search endpoint with query parameters
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    // Check if Elasticsearch is available
    const useElasticsearch = elasticsearchService.isServiceConnected();

    // Extract query parameters
    const {
      query,
      account,
      accountId,
      folder,
      from,
      to,
      subject,
      startDate,
      endDate,
      isRead,
      isFlagged,
      hasAttachments,
      limit,
      offset,
    } = req.query;

    // Use Elasticsearch if available, otherwise fall back to EmailService
    if (useElasticsearch) {
      // Elasticsearch search
      const searchQuery: any = {};

      if (query) searchQuery.query = query as string;
      if (account || accountId) searchQuery.accountId = (account || accountId) as string;
      if (folder) searchQuery.folder = folder as string;
      if (from) searchQuery.from = from as string;
      if (to) searchQuery.to = to as string;
      if (subject) searchQuery.subject = subject as string;
      if (startDate) searchQuery.startDate = new Date(startDate as string);
      if (endDate) searchQuery.endDate = new Date(endDate as string);
      if (isRead !== undefined) searchQuery.isRead = isRead === 'true';
      if (isFlagged !== undefined) searchQuery.isFlagged = isFlagged === 'true';
      if (hasAttachments !== undefined) searchQuery.hasAttachments = hasAttachments === 'true';
      if (limit) searchQuery.limit = Number(limit);
      if (offset) searchQuery.offset = Number(offset);

      const result = await elasticsearchService.search(searchQuery);

      return res.json({
        status: 'success',
        source: 'elasticsearch',
        total: result.total,
        count: result.hits.length,
        took: result.took,
        emails: result.hits,
      });
    } else {
      // Fallback to EmailService
      if (!emailService.isServiceInitialized()) {
        return res.status(503).json({
          status: 'error',
          message: 'Email service not initialized',
        });
      }

      // Build criteria for EmailService
      const criteria: any = {};
      if (from) criteria.from = from as string;
      if (to) criteria.to = to as string;
      if (subject) criteria.subject = subject as string;
      if (startDate) criteria.since = new Date(startDate as string);
      if (endDate) criteria.before = new Date(endDate as string);
      if (isRead !== undefined) criteria.seen = isRead === 'true';
      if (isFlagged !== undefined) criteria.flagged = isFlagged === 'true';

      const accountIdStr = (account || accountId) as string;

      let emails;
      if (accountIdStr) {
        // Search specific account
        emails = await emailService.fetchEmailsByCriteria(accountIdStr, criteria);
      } else {
        // Search all accounts
        const resultsMap = await emailService.searchAllAccounts(criteria);
        emails = [];
        for (const accountEmails of resultsMap.values()) {
          emails.push(...accountEmails);
        }
      }

      // Apply limit if specified
      const limitNum = limit ? Number(limit) : undefined;
      if (limitNum && emails.length > limitNum) {
        emails = emails.slice(0, limitNum);
      }

      return res.json({
        status: 'success',
        source: 'imap',
        total: emails.length,
        count: emails.length,
        emails,
      });
    }
  } catch (error) {
    return res.status(500).json({
      status: 'error',
      message: error instanceof Error ? error.message : 'Search failed',
    });
  }
});

/**
 * GET /emails/folder/:folder
 * 
 * Get emails from a specific folder (e.g., INBOX, Sent, Drafts)
 */
router.get('/folder/:folder', async (req: Request, res: Response) => {
  try {
    const { folder } = req.params;
    const limit = Number(req.query.limit) || 50;
    const accountId = req.query.account as string;

    if (!folder) {
      return res.status(400).json({
        status: 'error',
        message: 'Folder parameter is required',
      });
    }

    // Use Elasticsearch if available
    if (elasticsearchService.isServiceConnected()) {
      let result;
      
      if (accountId) {
        // Search by account and folder
        result = await elasticsearchService.searchByAccountAndFolder(
          accountId,
          folder,
          limit
        );
      } else {
        // Search by folder across all accounts
        result = await elasticsearchService.searchByFolder(folder, limit);
      }

      return res.json({
        status: 'success',
        source: 'elasticsearch',
        folder,
        accountId: accountId || 'all',
        total: result.total,
        count: result.hits.length,
        took: result.took,
        emails: result.hits,
      });
    } else {
      // Fallback to EmailService
      if (!emailService.isServiceInitialized()) {
        return res.status(503).json({
          status: 'error',
          message: 'Email service not initialized',
        });
      }

      // Note: EmailService doesn't have folder filtering in its current implementation
      // This would require IMAP folder selection, which is a feature enhancement
      return res.status(501).json({
        status: 'error',
        message: 'Folder filtering requires Elasticsearch. Please start Elasticsearch with: docker-compose up -d',
      });
    }
  } catch (error) {
    return res.status(500).json({
      status: 'error',
      message: error instanceof Error ? error.message : 'Search failed',
    });
  }
});

/**
 * GET /emails/account/:id
 * 
 * Get emails from a specific account
 */
router.get('/account/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const limit = Number(req.query.limit) || 50;
    const folder = req.query.folder as string;

    if (!id) {
      return res.status(400).json({
        status: 'error',
        message: 'Account ID parameter is required',
      });
    }

    // Use Elasticsearch if available
    if (elasticsearchService.isServiceConnected()) {
      let result;

      if (folder) {
        // Search by account and folder
        result = await elasticsearchService.searchByAccountAndFolder(id, folder, limit);
      } else {
        // Search by account only
        result = await elasticsearchService.searchByAccount(id, limit);
      }

      return res.json({
        status: 'success',
        source: 'elasticsearch',
        accountId: id,
        folder: folder || 'all',
        total: result.total,
        count: result.hits.length,
        took: result.took,
        emails: result.hits,
      });
    } else {
      // Fallback to EmailService
      if (!emailService.isServiceInitialized()) {
        return res.status(503).json({
          status: 'error',
          message: 'Email service not initialized',
        });
      }

      const emails = await emailService.fetchLast30Days(id);

      // Apply limit
      const limitedEmails = emails.slice(0, limit);

      return res.json({
        status: 'success',
        source: 'imap',
        accountId: id,
        total: emails.length,
        count: limitedEmails.length,
        emails: limitedEmails,
      });
    }
  } catch (error) {
    return res.status(500).json({
      status: 'error',
      message: error instanceof Error ? error.message : 'Search failed',
    });
  }
});

/**
 * GET /emails/stats
 * 
 * Get email statistics
 */
router.get('/stats', async (_req: Request, res: Response) => {
  try {
    if (!elasticsearchService.isServiceConnected()) {
      return res.status(503).json({
        status: 'error',
        message: 'Statistics require Elasticsearch. Please start: docker-compose up -d',
      });
    }

    const stats = await elasticsearchService.getStatistics();

    return res.json({
      status: 'success',
      statistics: stats,
    });
  } catch (error) {
    return res.status(500).json({
      status: 'error',
      message: error instanceof Error ? error.message : 'Failed to get statistics',
    });
  }
});

/**
 * GET /emails/recent
 * 
 * Get most recent emails across all accounts
 */
router.get('/recent', async (req: Request, res: Response) => {
  try {
    const limit = Number(req.query.limit) || 20;
    const accountId = req.query.account as string;

    if (elasticsearchService.isServiceConnected()) {
      // Use Elasticsearch for fast sorted results
      const searchQuery: any = { limit };
      if (accountId) searchQuery.accountId = accountId;

      const result = await elasticsearchService.search(searchQuery);

      return res.json({
        status: 'success',
        source: 'elasticsearch',
        count: result.hits.length,
        emails: result.hits,
      });
    } else {
      // Fallback to EmailService
      if (!emailService.isServiceInitialized()) {
        return res.status(503).json({
          status: 'error',
          message: 'Email service not initialized',
        });
      }

      const emails = await emailService.getAllEmailsSorted(limit);

      return res.json({
        status: 'success',
        source: 'imap',
        count: emails.length,
        emails,
      });
    }
  } catch (error) {
    return res.status(500).json({
      status: 'error',
      message: error instanceof Error ? error.message : 'Failed to fetch recent emails',
    });
  }
});

/**
 * GET /emails/unread
 * 
 * Get unread emails
 */
router.get('/unread', async (req: Request, res: Response) => {
  try {
    const limit = Number(req.query.limit) || 50;
    const accountId = req.query.account as string;

    if (elasticsearchService.isServiceConnected()) {
      const searchQuery: any = {
        isRead: false,
        limit,
      };
      if (accountId) searchQuery.accountId = accountId;

      const result = await elasticsearchService.search(searchQuery);

      return res.json({
        status: 'success',
        source: 'elasticsearch',
        total: result.total,
        count: result.hits.length,
        emails: result.hits,
      });
    } else {
      // Fallback to EmailService
      if (!emailService.isServiceInitialized()) {
        return res.status(503).json({
          status: 'error',
          message: 'Email service not initialized',
        });
      }

      const emails = await emailService.getAllEmailsSorted();
      const unread = emails.filter(e => !e.isRead).slice(0, limit);

      return res.json({
        status: 'success',
        source: 'imap',
        total: unread.length,
        count: unread.length,
        emails: unread,
      });
    }
  } catch (error) {
    return res.status(500).json({
      status: 'error',
      message: error instanceof Error ? error.message : 'Failed to fetch unread emails',
    });
  }
});

export default router;

