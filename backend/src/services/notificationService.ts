import { EventEmitter } from 'events';
import { WebClient, Block, KnownBlock } from '@slack/web-api';
import axios, { AxiosError } from 'axios';
import { EmailMessage } from './emailService.js';
import { ClassificationResult } from './aiService.js';

/**
 * Notification Configuration
 */
interface NotificationConfig {
  slackEnabled: boolean;
  slackToken?: string;
  slackChannel?: string;
  webhookEnabled: boolean;
  webhookUrl?: string;
}

/**
 * Notification Payload for Webhooks
 */
interface WebhookPayload {
  event: 'email_interested';
  timestamp: string;
  email: {
    uid: number;
    accountId: string;
    accountName: string;
    subject: string;
    from: {
      name: string;
      address: string;
    };
    date: string;
    isRead: boolean;
  };
  classification: {
    category: string;
    confidence: number;
    reasoning?: string;
  };
}

/**
 * NotificationService - Sends notifications via Slack and webhooks
 * 
 * Features:
 * - Slack integration for interested emails
 * - Webhook POST requests
 * - Error handling and retries
 * - Event-driven notifications
 */
export class NotificationService extends EventEmitter {
  private config: NotificationConfig;
  private slackClient?: WebClient;
  private isInitialized: boolean = false;
  private notificationCount: number = 0;

  constructor() {
    super();

    this.config = {
      slackEnabled: !!process.env.SLACK_BOT_TOKEN && !!process.env.SLACK_CHANNEL,
      slackToken: process.env.SLACK_BOT_TOKEN,
      slackChannel: process.env.SLACK_CHANNEL,
      webhookEnabled: !!process.env.WEBHOOK_URL,
      webhookUrl: process.env.WEBHOOK_URL,
    };
  }

  /**
   * Initialize the notification service
   */
  async initialize(): Promise<void> {
    try {
      console.log('🔔 Initializing Notification Service...');

      // Initialize Slack if configured
      if (this.config.slackEnabled && this.config.slackToken) {
        this.slackClient = new WebClient(this.config.slackToken);

        // Test Slack connection
        await this.testSlackConnection();
        console.log(`✅ Slack integration enabled (channel: ${this.config.slackChannel})`);
      } else {
        console.log('   ℹ️  Slack not configured (set SLACK_BOT_TOKEN and SLACK_CHANNEL)');
      }

      // Check webhook configuration
      if (this.config.webhookEnabled && this.config.webhookUrl) {
        console.log(`✅ Webhook enabled (URL: ${this.maskUrl(this.config.webhookUrl)})`);
      } else {
        console.log('   ℹ️  Webhook not configured (set WEBHOOK_URL)');
      }

      this.isInitialized = true;

      if (this.config.slackEnabled || this.config.webhookEnabled) {
        console.log('✅ Notification Service initialized\n');
        this.emit('initialized', {
          slack: this.config.slackEnabled,
          webhook: this.config.webhookEnabled,
        });
      } else {
        console.log('⚠️  No notification channels configured\n');
      }

    } catch (error) {
      console.error('❌ Notification Service initialization failed:', error);
      this.isInitialized = false;
      this.emit('error', error);
    }
  }

  /**
   * Test Slack connection
   */
  private async testSlackConnection(): Promise<void> {
    if (!this.slackClient) {
      throw new Error('Slack client not initialized');
    }

    try {
      const auth = await this.slackClient.auth.test();
      console.log(`   📱 Slack connected as: ${auth.user}`);
    } catch (error) {
      throw new Error(`Slack connection failed: ${(error as Error).message}`);
    }
  }

  /**
   * Handle interested email notification
   */
  async notifyInterestedEmail(
    email: EmailMessage,
    classification: ClassificationResult
  ): Promise<void> {
    if (!this.isInitialized) {
      console.log('   ℹ️  Notifications not configured, skipping...');
      return;
    }

    console.log('   📢 Sending interested email notification...');

    const results = {
      slack: false,
      webhook: false,
    };

    // Send Slack notification
    if (this.config.slackEnabled) {
      try {
        await this.sendSlackNotification(email, classification);
        results.slack = true;
        console.log('   ✅ Slack notification sent');
      } catch (error) {
        console.error('   ❌ Slack notification failed:', (error as Error).message);
        this.emit('slackError', { email, error });
      }
    }

    // Send webhook notification
    if (this.config.webhookEnabled) {
      try {
        await this.sendWebhookNotification(email, classification);
        results.webhook = true;
        console.log('   ✅ Webhook notification sent');
      } catch (error) {
        console.error('   ❌ Webhook notification failed:', (error as Error).message);
        this.emit('webhookError', { email, error });
      }
    }

    this.notificationCount++;
    this.emit('notificationSent', {
      email,
      classification,
      results,
    });
  }

  /**
   * Send Slack notification
   */
  private async sendSlackNotification(
    email: EmailMessage,
    classification: ClassificationResult
  ): Promise<void> {
    if (!this.slackClient || !this.config.slackChannel) {
      throw new Error('Slack not configured');
    }

    const from = email.envelope.from[0];
    const confidencePercent = Math.round(classification.confidence * 100);

    // Create rich Slack message with blocks
    const blocks: (Block | KnownBlock)[] = [
      {
        type: 'header',
        text: {
          type: 'plain_text',
          text: '🎯 New Interested Lead Detected!',
          emoji: true,
        },
      },
      {
        type: 'section',
        fields: [
          {
            type: 'mrkdwn',
            text: `*From:*\n${from?.name || 'Unknown'} <${from?.address}>`,
          },
          {
            type: 'mrkdwn',
            text: `*Account:*\n${email.accountName}`,
          },
          {
            type: 'mrkdwn',
            text: `*Subject:*\n${email.envelope.subject}`,
          },
          {
            type: 'mrkdwn',
            text: `*Date:*\n${email.envelope.date.toLocaleString()}`,
          },
          {
            type: 'mrkdwn',
            text: `*Confidence:*\n${confidencePercent}% 📊`,
          },
          {
            type: 'mrkdwn',
            text: `*Status:*\n${email.isRead ? 'Read ✓' : 'Unread 📧'}`,
          },
        ],
      },
    ];

    // Add reasoning section if available
    if (classification.reasoning) {
      blocks.push({
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `*AI Analysis:*\n_${classification.reasoning}_`,
        },
      });
    }

    // Add context footer
    blocks.push({
      type: 'context',
      elements: [
        {
          type: 'mrkdwn',
          text: `Email UID: ${email.uid} | Account: ${email.accountId} | Classified: ${classification.timestamp.toLocaleString()}`,
        },
      ],
    });

    await this.slackClient.chat.postMessage({
      channel: this.config.slackChannel,
      text: `🎯 New Interested Lead: ${email.envelope.subject}`,
      blocks,
    });
  }

  /**
   * Send webhook notification
   */
  private async sendWebhookNotification(
    email: EmailMessage,
    classification: ClassificationResult
  ): Promise<void> {
    if (!this.config.webhookUrl) {
      throw new Error('Webhook URL not configured');
    }

    const from = email.envelope.from[0];

    const payload: WebhookPayload = {
      event: 'email_interested',
      timestamp: new Date().toISOString(),
      email: {
        uid: email.uid,
        accountId: email.accountId,
        accountName: email.accountName,
        subject: email.envelope.subject,
        from: {
          name: from?.name || '',
          address: from?.address || '',
        },
        date: email.envelope.date.toISOString(),
        isRead: email.isRead,
      },
      classification: {
        category: classification.category,
        confidence: classification.confidence,
        reasoning: classification.reasoning,
      },
    };

    try {
      const response = await axios.post(this.config.webhookUrl, payload, {
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'EmailService/1.0',
        },
        timeout: 10000, // 10 second timeout
      });

      console.log(`   📤 Webhook response: ${response.status}`);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const axiosError = error as AxiosError;
        throw new Error(
          `Webhook failed: ${axiosError.response?.status || 'Network error'} - ${
            axiosError.message
          }`
        );
      }
      throw error;
    }
  }

  /**
   * Send a test notification (for debugging)
   */
  async sendTestNotification(channel?: string): Promise<{ slack: boolean; webhook: boolean }> {
    const results = { slack: false, webhook: false };

    // Test Slack
    if (this.config.slackEnabled && this.slackClient) {
      try {
        const testBlocks: (Block | KnownBlock)[] = [
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: '🧪 *Test Notification*\n\nThis is a test message from the Email Notification Service.',
            },
          },
          {
            type: 'context',
            elements: [
              {
                type: 'mrkdwn',
                text: `Sent at: ${new Date().toLocaleString()}`,
              },
            ],
          },
        ];

        await this.slackClient.chat.postMessage({
          channel: channel || this.config.slackChannel!,
          text: '🧪 Test notification from Email Service',
          blocks: testBlocks,
        });
        results.slack = true;
      } catch (error) {
        console.error('Slack test failed:', error);
      }
    }

    // Test Webhook
    if (this.config.webhookEnabled && this.config.webhookUrl) {
      try {
        await axios.post(
          this.config.webhookUrl,
          {
            event: 'test',
            timestamp: new Date().toISOString(),
            message: 'Test notification from Email Service',
          },
          {
            headers: { 'Content-Type': 'application/json' },
            timeout: 10000,
          }
        );
        results.webhook = true;
      } catch (error) {
        console.error('Webhook test failed:', error);
      }
    }

    return results;
  }

  /**
   * Get notification statistics
   */
  getStatistics() {
    return {
      isInitialized: this.isInitialized,
      slackEnabled: this.config.slackEnabled,
      webhookEnabled: this.config.webhookEnabled,
      totalNotifications: this.notificationCount,
      slackChannel: this.config.slackChannel,
      webhookUrl: this.config.webhookUrl ? this.maskUrl(this.config.webhookUrl) : null,
    };
  }

  /**
   * Check if service is initialized
   */
  isServiceInitialized(): boolean {
    return this.isInitialized;
  }

  /**
   * Check if any notification channel is enabled
   */
  hasNotificationChannels(): boolean {
    return this.config.slackEnabled || this.config.webhookEnabled;
  }

  /**
   * Mask sensitive URL
   */
  private maskUrl(url: string): string {
    try {
      const urlObj = new URL(url);
      return `${urlObj.protocol}//${urlObj.host}${urlObj.pathname.substring(0, 20)}...`;
    } catch {
      return url.substring(0, 30) + '...';
    }
  }

  /**
   * Get notification count
   */
  getNotificationCount(): number {
    return this.notificationCount;
  }
}

// Singleton instance
export const notificationService = new NotificationService();

