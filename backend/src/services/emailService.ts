import { EventEmitter } from 'events';
import { ImapFlow } from 'imapflow';
import {
  ImapAccountConfig,
  createImapClient,
  IMAP_ACCOUNTS,
  GLOBAL_CONFIG,
} from '../config/imapConfig.js';

/**
 * Email Message Interface with full details
 */
export interface EmailMessage {
  uid: number;
  accountId: string;
  accountName: string;
  messageId?: string;
  flags: Set<string>;
  internalDate?: Date;
  size?: number;
  envelope: {
    date: Date;
    subject: string;
    from: Array<{ name: string; address: string }>;
    to?: Array<{ name: string; address: string }>;
    cc?: Array<{ name: string; address: string }>;
    replyTo?: Array<{ name: string; address: string }>;
  };
  bodyStructure?: any;
  isRead: boolean;
  isAnswered: boolean;
  isFlagged: boolean;
  isDraft: boolean;
}

/**
 * Email Search Criteria
 */
export interface EmailSearchCriteria {
  since?: Date;
  before?: Date;
  from?: string;
  to?: string;
  subject?: string;
  unseen?: boolean;
  seen?: boolean;
  flagged?: boolean;
}

/**
 * Account Connection Info
 */
interface AccountConnection {
  account: ImapAccountConfig;
  client: ImapFlow;
  isConnected: boolean;
  isIdling: boolean;
  lastError?: Error;
  reconnectTimer?: NodeJS.Timeout;
  mailbox: string;
}

/**
 * EmailService - Comprehensive email service with IDLE support
 * 
 * Features:
 * - Multiple IMAP account support
 * - Fetch last 30 days of emails
 * - Persistent IDLE mode connections
 * - Real-time email notifications
 * - Event-driven architecture
 */
export class EmailService extends EventEmitter {
  private connections: Map<string, AccountConnection> = new Map();
  private isInitialized: boolean = false;
  private readonly DAYS_TO_FETCH = 30;

  constructor() {
    super();
  }

  /**
   * Initialize the email service and connect to all accounts
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) {
      console.log('📧 EmailService already initialized');
      return;
    }

    console.log('📧 Initializing EmailService...');

    if (IMAP_ACCOUNTS.length === 0) {
      console.warn('⚠️  No IMAP accounts configured');
      this.emit('noAccounts');
      return;
    }

    // Connect to all accounts
    for (const account of IMAP_ACCOUNTS) {
      try {
        await this.connectAccount(account);
      } catch (error) {
        console.error(`Failed to connect account ${account.name}:`, error);
      }
    }

    this.isInitialized = true;
    console.log(`✅ EmailService initialized with ${this.connections.size} account(s)`);
    this.emit('initialized', {
      accountCount: this.connections.size,
      accounts: Array.from(this.connections.keys()),
    });
  }

  /**
   * Connect to a single IMAP account
   */
  private async connectAccount(account: ImapAccountConfig): Promise<void> {
    console.log(`[${account.name}] Connecting...`);

    const client = createImapClient(account);
    
    const connection: AccountConnection = {
      account,
      client,
      isConnected: false,
      isIdling: false,
      mailbox: 'INBOX',
    };

    // Setup event handlers
    this.setupClientEventHandlers(connection);

    // Connect
    try {
      await client.connect();
      connection.isConnected = true;
      
      console.log(`✅ [${account.name}] Connected`);
      this.emit('accountConnected', {
        accountId: account.id,
        accountName: account.name,
      });

      // Store connection
      this.connections.set(account.id, connection);

      // Select INBOX and start IDLE
      await this.selectMailbox(account.id, 'INBOX');
      
      // Fetch last 30 days of emails
      await this.fetchLast30Days(account.id);

      // Start IDLE mode for real-time updates
      if (GLOBAL_CONFIG.idleEnabled) {
        await this.startIdleMode(account.id);
      }

    } catch (error) {
      console.error(`❌ [${account.name}] Connection failed:`, error);
      connection.lastError = error as Error;
      this.emit('accountError', {
        accountId: account.id,
        accountName: account.name,
        error,
      });
      throw error;
    }
  }

  /**
   * Setup event handlers for IMAP client
   */
  private setupClientEventHandlers(connection: AccountConnection): void {
    const { client, account } = connection;

    client.on('error', (err) => {
      console.error(`[${account.name}] Error:`, err);
      connection.lastError = err;
      this.emit('error', {
        accountId: account.id,
        accountName: account.name,
        error: err,
      });
      this.handleDisconnection(account.id);
    });

    client.on('close', () => {
      console.log(`[${account.name}] Connection closed`);
      connection.isConnected = false;
      connection.isIdling = false;
      this.emit('accountDisconnected', {
        accountId: account.id,
        accountName: account.name,
      });
      this.handleDisconnection(account.id);
    });

    client.on('exists', async (data) => {
      console.log(`[${account.name}] New message(s): ${data.count}`);
      this.emit('newMessageCount', {
        accountId: account.id,
        accountName: account.name,
        count: data.count,
      });
      
      // Fetch the new message(s)
      await this.fetchLatestMessages(account.id);
    });

    client.on('expunge', (data) => {
      console.log(`[${account.name}] Message deleted: UID ${data.uid}`);
      this.emit('messageDeleted', {
        accountId: account.id,
        uid: data.uid,
      });
    });

    client.on('flags', (data) => {
      this.emit('flagsUpdated', {
        accountId: account.id,
        uid: data.uid,
        flags: data.flags,
      });
    });
  }

  /**
   * Handle disconnection and attempt reconnection
   */
  private handleDisconnection(accountId: string): void {
    const connection = this.connections.get(accountId);
    if (!connection) return;

    connection.isConnected = false;
    connection.isIdling = false;

    if (connection.reconnectTimer) {
      clearTimeout(connection.reconnectTimer);
    }

    if (GLOBAL_CONFIG.idleEnabled) {
      console.log(`[${connection.account.name}] Scheduling reconnection...`);
      connection.reconnectTimer = setTimeout(() => {
        this.reconnectAccount(accountId);
      }, GLOBAL_CONFIG.reconnectDelay);
    }
  }

  /**
   * Reconnect to an account
   */
  private async reconnectAccount(accountId: string): Promise<void> {
    const connection = this.connections.get(accountId);
    if (!connection) return;

    console.log(`[${connection.account.name}] Attempting to reconnect...`);

    try {
      // Remove old connection
      this.connections.delete(accountId);
      
      // Create new connection
      await this.connectAccount(connection.account);
    } catch (error) {
      console.error(`[${connection.account.name}] Reconnection failed:`, error);
    }
  }

  /**
   * Select a mailbox for an account
   */
  private async selectMailbox(accountId: string, mailbox: string = 'INBOX'): Promise<any> {
    const connection = this.connections.get(accountId);
    if (!connection || !connection.isConnected) {
      throw new Error(`Account ${accountId} not connected`);
    }

    const lock = await connection.client.getMailboxLock(mailbox);
    connection.mailbox = mailbox;
    const mailboxInfo = connection.client.mailbox;
    lock.release();

    console.log(`[${connection.account.name}] Selected mailbox: ${mailbox}`);
    return mailboxInfo;
  }

  /**
   * Fetch emails from the last 30 days
   */
  async fetchLast30Days(accountId: string): Promise<EmailMessage[]> {
    const connection = this.connections.get(accountId);
    if (!connection || !connection.isConnected) {
      throw new Error(`Account ${accountId} not connected`);
    }

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - this.DAYS_TO_FETCH);

    console.log(`[${connection.account.name}] Fetching emails since ${thirtyDaysAgo.toLocaleDateString()}`);

    return this.fetchEmailsByCriteria(accountId, {
      since: thirtyDaysAgo,
    });
  }

  /**
   * Fetch emails by search criteria
   */
  async fetchEmailsByCriteria(
    accountId: string,
    criteria: EmailSearchCriteria
  ): Promise<EmailMessage[]> {
    const connection = this.connections.get(accountId);
    if (!connection || !connection.isConnected) {
      throw new Error(`Account ${accountId} not connected`);
    }

    const lock = await connection.client.getMailboxLock(connection.mailbox);
    const messages: EmailMessage[] = [];

    try {
      // Build search query
      const searchQuery: any = {};
      
      if (criteria.since) {
        searchQuery.since = criteria.since;
      }
      if (criteria.before) {
        searchQuery.before = criteria.before;
      }
      if (criteria.from) {
        searchQuery.from = criteria.from;
      }
      if (criteria.to) {
        searchQuery.to = criteria.to;
      }
      if (criteria.subject) {
        searchQuery.subject = criteria.subject;
      }
      if (criteria.unseen !== undefined) {
        searchQuery.unseen = criteria.unseen;
      }
      if (criteria.seen !== undefined) {
        searchQuery.seen = criteria.seen;
      }
      if (criteria.flagged !== undefined) {
        searchQuery.flagged = criteria.flagged;
      }

      // Search for messages
      const searchResults = await connection.client.search(searchQuery);
      
      if (searchResults.length === 0) {
        console.log(`[${connection.account.name}] No messages found`);
        return messages;
      }

      console.log(`[${connection.account.name}] Found ${searchResults.length} message(s)`);

      // Fetch message details
      for await (const message of connection.client.fetch(searchResults, {
        envelope: true,
        flags: true,
        uid: true,
        bodyStructure: true,
        internalDate: true,
        size: true,
      })) {
        const emailMessage = this.parseMessage(message, accountId, connection.account.name);
        messages.push(emailMessage);
      }

    } finally {
      lock.release();
    }

    this.emit('emailsFetched', {
      accountId,
      accountName: connection.account.name,
      count: messages.length,
      criteria,
    });

    return messages.reverse(); // Most recent first
  }

  /**
   * Parse IMAP message into EmailMessage format
   */
  private parseMessage(message: any, accountId: string, accountName: string): EmailMessage {
    return {
      uid: message.uid,
      accountId,
      accountName,
      messageId: message.envelope.messageId,
      flags: message.flags,
      internalDate: message.internalDate,
      size: message.size,
      envelope: {
        date: message.envelope.date,
        subject: message.envelope.subject || '(No Subject)',
        from: message.envelope.from?.map((addr: any) => ({
          name: addr.name || '',
          address: addr.address || '',
        })) || [],
        to: message.envelope.to?.map((addr: any) => ({
          name: addr.name || '',
          address: addr.address || '',
        })),
        cc: message.envelope.cc?.map((addr: any) => ({
          name: addr.name || '',
          address: addr.address || '',
        })),
        replyTo: message.envelope.replyTo?.map((addr: any) => ({
          name: addr.name || '',
          address: addr.address || '',
        })),
      },
      bodyStructure: message.bodyStructure,
      isRead: message.flags.has('\\Seen'),
      isAnswered: message.flags.has('\\Answered'),
      isFlagged: message.flags.has('\\Flagged'),
      isDraft: message.flags.has('\\Draft'),
    };
  }

  /**
   * Fetch latest messages (used when new emails arrive)
   */
  private async fetchLatestMessages(accountId: string, limit: number = 5): Promise<void> {
    const connection = this.connections.get(accountId);
    if (!connection || !connection.isConnected) return;

    try {
      const lock = await connection.client.getMailboxLock(connection.mailbox);
      
      try {
        // Fetch last N messages
        for await (const message of connection.client.fetch('*', {
          envelope: true,
          flags: true,
          uid: true,
          bodyStructure: true,
          internalDate: true,
          size: true,
        }, { 
          uid: true 
        })) {
          const emailMessage = this.parseMessage(message, accountId, connection.account.name);
          
          // Emit new email event
          this.emit('newEmail', emailMessage);
          
          console.log(`📧 [${connection.account.name}] New email: ${emailMessage.envelope.subject}`);
          console.log(`   From: ${emailMessage.envelope.from[0]?.address}`);
          
          break; // Only get the latest one
        }
      } finally {
        lock.release();
      }
    } catch (error) {
      console.error(`[${connection.account.name}] Error fetching latest messages:`, error);
    }
  }

  /**
   * Start IDLE mode for an account
   */
  private async startIdleMode(accountId: string): Promise<void> {
    const connection = this.connections.get(accountId);
    if (!connection || !connection.isConnected) {
      throw new Error(`Account ${accountId} not connected`);
    }

    if (connection.isIdling) {
      console.log(`[${connection.account.name}] Already in IDLE mode`);
      return;
    }

    try {
      console.log(`[${connection.account.name}] Starting IDLE mode...`);
      
      await connection.client.idle();
      connection.isIdling = true;
      
      console.log(`✅ [${connection.account.name}] IDLE mode started`);
      this.emit('idleStarted', {
        accountId,
        accountName: connection.account.name,
      });

      // Restart IDLE after timeout
      setTimeout(() => {
        if (connection.isIdling) {
          this.restartIdle(accountId);
        }
      }, GLOBAL_CONFIG.idleTimeout);

    } catch (error) {
      console.error(`[${connection.account.name}] IDLE start failed:`, error);
      connection.isIdling = false;
      throw error;
    }
  }

  /**
   * Restart IDLE mode
   */
  private async restartIdle(accountId: string): Promise<void> {
    const connection = this.connections.get(accountId);
    if (!connection) return;

    try {
      console.log(`[${connection.account.name}] Restarting IDLE...`);
      connection.isIdling = false;
      await this.startIdleMode(accountId);
    } catch (error) {
      console.error(`[${connection.account.name}] IDLE restart failed:`, error);
    }
  }

  /**
   * Fetch all emails from all accounts (last 30 days)
   */
  async fetchAllLast30Days(): Promise<Map<string, EmailMessage[]>> {
    const allEmails = new Map<string, EmailMessage[]>();

    for (const [accountId, connection] of this.connections) {
      try {
        const emails = await this.fetchLast30Days(accountId);
        allEmails.set(accountId, emails);
      } catch (error) {
        console.error(`Error fetching emails from ${connection.account.name}:`, error);
      }
    }

    return allEmails;
  }

  /**
   * Get all emails sorted by date (most recent first)
   */
  async getAllEmailsSorted(limit?: number): Promise<EmailMessage[]> {
    const allEmailsMap = await this.fetchAllLast30Days();
    const allEmails: EmailMessage[] = [];

    for (const emails of allEmailsMap.values()) {
      allEmails.push(...emails);
    }

    // Sort by date (most recent first)
    allEmails.sort((a, b) => {
      const dateA = a.envelope.date.getTime();
      const dateB = b.envelope.date.getTime();
      return dateB - dateA;
    });

    return limit ? allEmails.slice(0, limit) : allEmails;
  }

  /**
   * Search emails across all accounts
   */
  async searchAllAccounts(criteria: EmailSearchCriteria): Promise<Map<string, EmailMessage[]>> {
    const results = new Map<string, EmailMessage[]>();

    for (const [accountId] of this.connections) {
      try {
        const emails = await this.fetchEmailsByCriteria(accountId, criteria);
        results.set(accountId, emails);
      } catch (error) {
        console.error(`Error searching account ${accountId}:`, error);
      }
    }

    return results;
  }

  /**
   * Get connection status of all accounts
   */
  getStatus(): Array<{
    accountId: string;
    accountName: string;
    email: string;
    isConnected: boolean;
    isIdling: boolean;
    mailbox: string;
    lastError?: string;
  }> {
    const statuses = [];

    for (const [accountId, connection] of this.connections) {
      statuses.push({
        accountId,
        accountName: connection.account.name,
        email: connection.account.auth.user,
        isConnected: connection.isConnected,
        isIdling: connection.isIdling,
        mailbox: connection.mailbox,
        lastError: connection.lastError?.message,
      });
    }

    return statuses;
  }

  /**
   * Get account by ID
   */
  getAccount(accountId: string): ImapAccountConfig | undefined {
    return this.connections.get(accountId)?.account;
  }

  /**
   * Get all account IDs
   */
  getAccountIds(): string[] {
    return Array.from(this.connections.keys());
  }

  /**
   * Get total number of connected accounts
   */
  getAccountCount(): number {
    return this.connections.size;
  }

  /**
   * Disconnect from all accounts
   */
  async disconnectAll(): Promise<void> {
    console.log('📧 Disconnecting all accounts...');

    for (const [accountId, connection] of this.connections) {
      try {
        if (connection.reconnectTimer) {
          clearTimeout(connection.reconnectTimer);
        }

        if (connection.isConnected) {
          await connection.client.logout();
        }
        
        console.log(`[${connection.account.name}] Disconnected`);
      } catch (error) {
        console.error(`Error disconnecting ${accountId}:`, error);
      }
    }

    this.connections.clear();
    this.isInitialized = false;
    
    this.emit('shutdown');
    console.log('✅ All accounts disconnected');
  }

  /**
   * Check if service is initialized
   */
  isServiceInitialized(): boolean {
    return this.isInitialized;
  }
}

// Singleton instance
export const emailService = new EmailService();

