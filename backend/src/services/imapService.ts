import { ImapFlow } from 'imapflow';
import { EventEmitter } from 'events';
import {
  ImapAccountConfig,
  createImapClient,
  validateAccountConfig,
  GLOBAL_CONFIG,
} from '../config/imapConfig.js';

/**
 * Email Message Interface
 */
export interface EmailMessage {
  uid: number;
  flags: Set<string>;
  envelope: {
    date: Date;
    subject: string;
    from: Array<{ name: string; address: string }>;
    to?: Array<{ name: string; address: string }>;
  };
}

/**
 * IMAP Service for managing email connections with IDLE support
 */
export class ImapService extends EventEmitter {
  private client: ImapFlow;
  private account: ImapAccountConfig;
  private isConnected: boolean = false;
  private isIdling: boolean = false;
  private reconnectTimer?: NodeJS.Timeout;
  private mailbox: string = 'INBOX';

  constructor(account: ImapAccountConfig) {
    super();
    
    if (!validateAccountConfig(account)) {
      throw new Error(`Invalid account configuration: ${account.name}`);
    }

    this.account = account;
    this.client = createImapClient(account);
    this.setupEventHandlers();
  }

  /**
   * Setup event handlers for the IMAP client
   */
  private setupEventHandlers(): void {
    // Connection events
    this.client.on('error', (err) => {
      console.error(`[${this.account.name}] IMAP Error:`, err);
      this.emit('error', { account: this.account.id, error: err });
      this.handleDisconnect();
    });

    this.client.on('close', () => {
      console.log(`[${this.account.name}] Connection closed`);
      this.isConnected = false;
      this.isIdling = false;
      this.emit('disconnected', { account: this.account.id });
      this.handleDisconnect();
    });

    // Mailbox events
    this.client.on('exists', (data) => {
      console.log(`[${this.account.name}] New message exists:`, data);
      this.emit('newMessage', {
        account: this.account.id,
        mailbox: this.mailbox,
        count: data.count,
      });
      this.fetchLatestMessage();
    });

    this.client.on('expunge', (data) => {
      console.log(`[${this.account.name}] Message deleted:`, data);
      this.emit('messageDeleted', {
        account: this.account.id,
        uid: data.uid,
      });
    });

    this.client.on('flags', (data) => {
      console.log(`[${this.account.name}] Flags updated:`, data);
      this.emit('flagsUpdated', {
        account: this.account.id,
        uid: data.uid,
        flags: data.flags,
      });
    });
  }

  /**
   * Connect to IMAP server
   */
  async connect(): Promise<boolean> {
    try {
      if (this.isConnected) {
        console.log(`[${this.account.name}] Already connected`);
        return true;
      }

      console.log(`[${this.account.name}] Connecting to IMAP server...`);
      await this.client.connect();
      this.isConnected = true;
      
      console.log(`✅ [${this.account.name}] Connected successfully`);
      this.emit('connected', { account: this.account.id });
      
      return true;
    } catch (error) {
      console.error(`❌ [${this.account.name}] Connection failed:`, error);
      this.emit('error', { account: this.account.id, error });
      return false;
    }
  }

  /**
   * Disconnect from IMAP server
   */
  async disconnect(): Promise<void> {
    try {
      if (this.reconnectTimer) {
        clearTimeout(this.reconnectTimer);
        this.reconnectTimer = undefined;
      }

      if (this.isIdling) {
        await this.stopIdle();
      }

      if (this.isConnected) {
        await this.client.logout();
        this.isConnected = false;
        console.log(`[${this.account.name}] Disconnected`);
      }
    } catch (error) {
      console.error(`[${this.account.name}] Disconnect error:`, error);
    }
  }

  /**
   * Handle disconnection and attempt reconnection
   */
  private handleDisconnect(): void {
    this.isConnected = false;
    this.isIdling = false;

    if (GLOBAL_CONFIG.idleEnabled && !this.reconnectTimer) {
      console.log(`[${this.account.name}] Scheduling reconnection...`);
      this.reconnectTimer = setTimeout(() => {
        this.reconnectTimer = undefined;
        this.reconnect();
      }, GLOBAL_CONFIG.reconnectDelay);
    }
  }

  /**
   * Reconnect to IMAP server
   */
  private async reconnect(): Promise<void> {
    console.log(`[${this.account.name}] Attempting to reconnect...`);
    
    const connected = await this.connect();
    if (connected && GLOBAL_CONFIG.idleEnabled) {
      await this.selectMailbox(this.mailbox);
      await this.startIdle();
    }
  }

  /**
   * Select a mailbox
   */
  async selectMailbox(mailbox: string = 'INBOX'): Promise<any> {
    try {
      if (!this.isConnected) {
        await this.connect();
      }

      const lock = await this.client.getMailboxLock(mailbox);
      this.mailbox = mailbox;
      
      const mailboxInfo = this.client.mailbox;
      lock.release();
      
      console.log(`[${this.account.name}] Selected mailbox: ${mailbox}`);
      return mailboxInfo;
    } catch (error) {
      console.error(`[${this.account.name}] Error selecting mailbox:`, error);
      throw error;
    }
  }

  /**
   * Start IDLE mode for real-time updates
   */
  async startIdle(): Promise<void> {
    try {
      if (!this.isConnected) {
        await this.connect();
      }

      if (!GLOBAL_CONFIG.idleEnabled) {
        console.log(`[${this.account.name}] IDLE mode is disabled`);
        return;
      }

      if (this.isIdling) {
        console.log(`[${this.account.name}] Already in IDLE mode`);
        return;
      }

      console.log(`[${this.account.name}] Starting IDLE mode...`);
      
      // Start IDLE with timeout
      await this.client.idle();
      this.isIdling = true;
      
      console.log(`✅ [${this.account.name}] IDLE mode started`);
      this.emit('idleStarted', { account: this.account.id });

      // Set up IDLE timeout restart
      setTimeout(() => {
        if (this.isIdling) {
          this.restartIdle();
        }
      }, GLOBAL_CONFIG.idleTimeout);
      
    } catch (error) {
      console.error(`[${this.account.name}] Error starting IDLE:`, error);
      this.isIdling = false;
      throw error;
    }
  }

  /**
   * Stop IDLE mode
   */
  async stopIdle(): Promise<void> {
    try {
      if (!this.isIdling) {
        return;
      }

      console.log(`[${this.account.name}] Stopping IDLE mode...`);
      this.isIdling = false;
      
      // IDLE is automatically stopped when another command is issued
      // We can just set the flag to false
      
      console.log(`[${this.account.name}] IDLE mode stopped`);
      this.emit('idleStopped', { account: this.account.id });
    } catch (error) {
      console.error(`[${this.account.name}] Error stopping IDLE:`, error);
    }
  }

  /**
   * Restart IDLE mode (for timeout handling)
   */
  private async restartIdle(): Promise<void> {
    try {
      console.log(`[${this.account.name}] Restarting IDLE mode...`);
      await this.stopIdle();
      await this.startIdle();
    } catch (error) {
      console.error(`[${this.account.name}] Error restarting IDLE:`, error);
    }
  }

  /**
   * Fetch the latest message
   */
  private async fetchLatestMessage(): Promise<void> {
    try {
      const messages = await this.fetchMessages('*', 1);
      if (messages.length > 0) {
        this.emit('emailReceived', {
          account: this.account.id,
          message: messages[0],
        });
      }
    } catch (error) {
      console.error(`[${this.account.name}] Error fetching latest message:`, error);
    }
  }

  /**
   * Fetch messages from mailbox
   */
  async fetchMessages(
    sequence: string = '1:*',
    limit?: number
  ): Promise<EmailMessage[]> {
    try {
      if (!this.isConnected) {
        await this.connect();
      }

      const lock = await this.client.getMailboxLock(this.mailbox);
      const messages: EmailMessage[] = [];

      try {
        let count = 0;
        for await (const message of this.client.fetch(sequence, {
          envelope: true,
          flags: true,
          uid: true,
        })) {
          messages.push({
            uid: message.uid,
            flags: message.flags,
            envelope: {
              date: message.envelope.date,
              subject: message.envelope.subject,
              from: message.envelope.from.map((addr: any) => ({
                name: addr.name || '',
                address: addr.address || '',
              })),
              to: message.envelope.to?.map((addr: any) => ({
                name: addr.name || '',
                address: addr.address || '',
              })),
            },
          });

          count++;
          if (limit && count >= limit) break;
        }
      } finally {
        lock.release();
      }

      return messages.reverse(); // Most recent first
    } catch (error) {
      console.error(`[${this.account.name}] Error fetching messages:`, error);
      throw error;
    }
  }

  /**
   * Get account information
   */
  getAccountInfo(): ImapAccountConfig {
    return {
      ...this.account,
      auth: {
        user: this.account.auth.user,
        pass: '***', // Hide password
      },
    };
  }

  /**
   * Get connection status
   */
  getStatus() {
    return {
      accountId: this.account.id,
      accountName: this.account.name,
      isConnected: this.isConnected,
      isIdling: this.isIdling,
      currentMailbox: this.mailbox,
    };
  }
}

