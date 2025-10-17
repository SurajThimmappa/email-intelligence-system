import { Router, Request, Response } from 'express';
import { emailService } from '../services/emailService.js';
import { IMAP_ACCOUNTS } from '../config/imapConfig.js';

const router = Router();

/**
 * Get service status
 */
router.get('/status', (req: Request, res: Response) => {
  try {
    const statuses = emailService.getStatus();

    res.json({
      status: 'success',
      isInitialized: emailService.isServiceInitialized(),
      accountCount: emailService.getAccountCount(),
      accounts: statuses,
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * Get all configured accounts
 */
router.get('/accounts', (req: Request, res: Response) => {
  try {
    const accounts = IMAP_ACCOUNTS.map(acc => ({
      id: acc.id,
      name: acc.name,
      email: acc.auth.user,
      host: acc.host,
      enabled: acc.enabled,
    }));

    res.json({
      status: 'success',
      count: accounts.length,
      accounts,
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * Fetch last 30 days of emails from a specific account
 */
router.get('/last30days/:accountId', async (req: Request, res: Response) => {
  try {
    const { accountId } = req.params;

    if (!emailService.isServiceInitialized()) {
      return res.status(503).json({
        status: 'error',
        message: 'Email service not initialized',
      });
    }

    const emails = await emailService.fetchLast30Days(accountId);

    res.json({
      status: 'success',
      accountId,
      count: emails.length,
      period: '30 days',
      emails,
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error instanceof Error ? error.message : 'Failed to fetch emails',
    });
  }
});

/**
 * Fetch last 30 days of emails from all accounts
 */
router.get('/last30days', async (req: Request, res: Response) => {
  try {
    if (!emailService.isServiceInitialized()) {
      return res.status(503).json({
        status: 'error',
        message: 'Email service not initialized',
      });
    }

    const allEmailsMap = await emailService.fetchAllLast30Days();
    const result = [];

    for (const [accountId, emails] of allEmailsMap) {
      const account = emailService.getAccount(accountId);
      result.push({
        accountId,
        accountName: account?.name,
        count: emails.length,
        emails,
      });
    }

    const totalCount = result.reduce((sum, acc) => sum + acc.count, 0);

    res.json({
      status: 'success',
      period: '30 days',
      totalEmails: totalCount,
      accounts: result,
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error instanceof Error ? error.message : 'Failed to fetch emails',
    });
  }
});

/**
 * Get all emails sorted by date
 */
router.get('/all', async (req: Request, res: Response) => {
  try {
    if (!emailService.isServiceInitialized()) {
      return res.status(503).json({
        status: 'error',
        message: 'Email service not initialized',
      });
    }

    const limit = req.query.limit ? Number(req.query.limit) : undefined;
    const emails = await emailService.getAllEmailsSorted(limit);

    res.json({
      status: 'success',
      count: emails.length,
      limit: limit || 'none',
      emails,
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error instanceof Error ? error.message : 'Failed to fetch emails',
    });
  }
});

/**
 * Search emails across all accounts
 */
router.post('/search', async (req: Request, res: Response) => {
  try {
    if (!emailService.isServiceInitialized()) {
      return res.status(503).json({
        status: 'error',
        message: 'Email service not initialized',
      });
    }

    const criteria = req.body;
    
    // Parse dates if provided as strings
    if (criteria.since && typeof criteria.since === 'string') {
      criteria.since = new Date(criteria.since);
    }
    if (criteria.before && typeof criteria.before === 'string') {
      criteria.before = new Date(criteria.before);
    }

    const resultsMap = await emailService.searchAllAccounts(criteria);
    const results = [];

    for (const [accountId, emails] of resultsMap) {
      const account = emailService.getAccount(accountId);
      results.push({
        accountId,
        accountName: account?.name,
        count: emails.length,
        emails,
      });
    }

    const totalCount = results.reduce((sum, acc) => sum + acc.count, 0);

    res.json({
      status: 'success',
      totalResults: totalCount,
      criteria,
      accounts: results,
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error instanceof Error ? error.message : 'Search failed',
    });
  }
});

/**
 * Search emails in a specific account
 */
router.post('/search/:accountId', async (req: Request, res: Response) => {
  try {
    const { accountId } = req.params;

    if (!emailService.isServiceInitialized()) {
      return res.status(503).json({
        status: 'error',
        message: 'Email service not initialized',
      });
    }

    const criteria = req.body;
    
    // Parse dates if provided as strings
    if (criteria.since && typeof criteria.since === 'string') {
      criteria.since = new Date(criteria.since);
    }
    if (criteria.before && typeof criteria.before === 'string') {
      criteria.before = new Date(criteria.before);
    }

    const emails = await emailService.fetchEmailsByCriteria(accountId, criteria);

    res.json({
      status: 'success',
      accountId,
      count: emails.length,
      criteria,
      emails,
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error instanceof Error ? error.message : 'Search failed',
    });
  }
});

export default router;

