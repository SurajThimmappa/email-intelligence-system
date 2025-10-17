import { Router, Request, Response } from 'express';
import { imapManager } from '../services/imapManager.js';
import { IMAP_ACCOUNTS } from '../config/imapConfig.js';

const router = Router();

/**
 * Get all configured accounts status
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
 * Get status of all connected accounts
 */
router.get('/status', (req: Request, res: Response) => {
  try {
    const statuses = imapManager.getAllStatus();

    res.json({
      status: 'success',
      connectedAccounts: imapManager.getAccountCount(),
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
 * Get status of a specific account
 */
router.get('/status/:accountId', (req: Request, res: Response) => {
  try {
    const { accountId } = req.params;
    const service = imapManager.getService(accountId);

    if (!service) {
      return res.status(404).json({
        status: 'error',
        message: `Account ${accountId} not found`,
      });
    }

    res.json({
      status: 'success',
      account: service.getStatus(),
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * Fetch messages from a specific account
 */
router.get('/messages/:accountId', async (req: Request, res: Response) => {
  try {
    const { accountId } = req.params;
    const limit = Number(req.query.limit) || 10;

    const messages = await imapManager.fetchMessages(accountId, '1:*', limit);

    res.json({
      status: 'success',
      accountId,
      count: messages.length,
      messages,
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error instanceof Error ? error.message : 'Failed to fetch messages',
    });
  }
});

/**
 * Fetch messages from all accounts
 */
router.get('/messages', async (req: Request, res: Response) => {
  try {
    const limit = Number(req.query.limit) || 10;
    const allMessages = await imapManager.fetchAllMessages(limit);

    const totalCount = allMessages.reduce((sum, acc) => sum + acc.messages.length, 0);

    res.json({
      status: 'success',
      totalMessages: totalCount,
      accounts: allMessages,
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error instanceof Error ? error.message : 'Failed to fetch messages',
    });
  }
});

/**
 * Start IDLE mode for a specific account
 */
router.post('/idle/start/:accountId', async (req: Request, res: Response) => {
  try {
    const { accountId } = req.params;
    await imapManager.startIdle(accountId);

    res.json({
      status: 'success',
      message: `IDLE mode started for account ${accountId}`,
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error instanceof Error ? error.message : 'Failed to start IDLE',
    });
  }
});

/**
 * Stop IDLE mode for a specific account
 */
router.post('/idle/stop/:accountId', async (req: Request, res: Response) => {
  try {
    const { accountId } = req.params;
    await imapManager.stopIdle(accountId);

    res.json({
      status: 'success',
      message: `IDLE mode stopped for account ${accountId}`,
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error instanceof Error ? error.message : 'Failed to stop IDLE',
    });
  }
});

/**
 * Start IDLE mode for all accounts
 */
router.post('/idle/start', async (req: Request, res: Response) => {
  try {
    await imapManager.startAllIdle();

    res.json({
      status: 'success',
      message: 'IDLE mode started for all accounts',
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error instanceof Error ? error.message : 'Failed to start IDLE',
    });
  }
});

/**
 * Stop IDLE mode for all accounts
 */
router.post('/idle/stop', async (req: Request, res: Response) => {
  try {
    await imapManager.stopAllIdle();

    res.json({
      status: 'success',
      message: 'IDLE mode stopped for all accounts',
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error instanceof Error ? error.message : 'Failed to stop IDLE',
    });
  }
});

export default router;

