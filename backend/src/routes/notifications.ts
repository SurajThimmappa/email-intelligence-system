import { Router, Request, Response } from 'express';
import { notificationService } from '../services/notificationService.js';

const router = Router();

/**
 * Get notification service status
 */
router.get('/status', (_req: Request, res: Response) => {
  try {
    const stats = notificationService.getStatistics();

    return res.json({
      status: 'success',
      ...stats,
    });
  } catch (error) {
    return res.status(500).json({
      status: 'error',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * Send a test notification
 */
router.post('/test', async (req: Request, res: Response) => {
  try {
    if (!notificationService.isServiceInitialized()) {
      return res.status(503).json({
        status: 'error',
        message: 'Notification Service not initialized',
      });
    }

    if (!notificationService.hasNotificationChannels()) {
      return res.status(400).json({
        status: 'error',
        message: 'No notification channels configured. Set SLACK_BOT_TOKEN or WEBHOOK_URL in .env',
      });
    }

    const { channel } = req.body;

    const results = await notificationService.sendTestNotification(channel);

    return res.json({
      status: 'success',
      message: 'Test notification sent',
      results,
    });
  } catch (error) {
    return res.status(500).json({
      status: 'error',
      message: error instanceof Error ? error.message : 'Test notification failed',
    });
  }
});

/**
 * Get notification statistics
 */
router.get('/stats', (_req: Request, res: Response) => {
  try {
    const stats = notificationService.getStatistics();

    return res.json({
      status: 'success',
      statistics: stats,
    });
  } catch (error) {
    return res.status(500).json({
      status: 'error',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

export default router;

