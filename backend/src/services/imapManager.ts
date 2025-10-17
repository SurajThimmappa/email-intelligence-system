import { EventEmitter } from 'events';
import { ImapService } from './imapService.js';
import { IMAP_ACCOUNTS, ImapAccountConfig } from '../config/imapConfig.js';

/**
 * IMAP Manager - Manages multiple IMAP accounts
 */
export class ImapManager extends EventEmitter {
  private services: Map<string, ImapService> = new Map();
  private isInitialized: boolean = false;

  constructor() {
    super();
  }

  /**
   * Initialize all configured IMAP accounts
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) {
      console.log('IMAP Manager already initialized');
      return;
    }

    console.log('🚀 Initializing IMAP Manager...');

    if (IMAP_ACCOUNTS.length === 0) {
      console.warn('⚠️  No IMAP accounts configured. Skipping initialization.');
      return;
    }

    for (const account of IMAP_ACCOUNTS) {
      try {
        await this.addAccount(account);
      } catch (error) {
        console.error(`Failed to initialize account ${account.name}:`, error);
      }
    }

    this.isInitialized = true;
    console.log(`✅ IMAP Manager initialized with ${this.services.size} account(s)`);
  }

  /**
   * Add and connect an IMAP account
   */
  async addAccount(account: ImapAccountConfig): Promise<boolean> {
    try {
      if (this.services.has(account.id)) {
        console.log(`Account ${account.name} already exists`);
        return true;
      }

      const service = new ImapService(account);
      
      // Forward events from service to manager
      service.on('connected', (data) => this.emit('accountConnected', data));
      service.on('disconnected', (data) => this.emit('accountDisconnected', data));
      service.on('error', (data) => this.emit('accountError', data));
      service.on('newMessage', (data) => this.emit('newMessage', data));
      service.on('emailReceived', (data) => this.emit('emailReceived', data));
      service.on('messageDeleted', (data) => this.emit('messageDeleted', data));
      service.on('flagsUpdated', (data) => this.emit('flagsUpdated', data));
      service.on('idleStarted', (data) => this.emit('idleStarted', data));
      service.on('idleStopped', (data) => this.emit('idleStopped', data));

      // Connect to the account
      const connected = await service.connect();
      
      if (connected) {
        this.services.set(account.id, service);
        
        // Select inbox and start IDLE mode
        await service.selectMailbox('INBOX');
        await service.startIdle();
        
        console.log(`✅ Account ${account.name} added and connected`);
        return true;
      }

      return false;
    } catch (error) {
      console.error(`Failed to add account ${account.name}:`, error);
      return false;
    }
  }

  /**
   * Remove an IMAP account
   */
  async removeAccount(accountId: string): Promise<boolean> {
    const service = this.services.get(accountId);
    
    if (!service) {
      console.log(`Account ${accountId} not found`);
      return false;
    }

    try {
      await service.disconnect();
      this.services.delete(accountId);
      console.log(`Account ${accountId} removed`);
      return true;
    } catch (error) {
      console.error(`Error removing account ${accountId}:`, error);
      return false;
    }
  }

  /**
   * Get service for a specific account
   */
  getService(accountId: string): ImapService | undefined {
    return this.services.get(accountId);
  }

  /**
   * Get all services
   */
  getAllServices(): ImapService[] {
    return Array.from(this.services.values());
  }

  /**
   * Get all account IDs
   */
  getAccountIds(): string[] {
    return Array.from(this.services.keys());
  }

  /**
   * Get status of all accounts
   */
  getAllStatus() {
    const statuses = [];
    
    for (const [accountId, service] of this.services.entries()) {
      statuses.push(service.getStatus());
    }
    
    return statuses;
  }

  /**
   * Fetch messages from a specific account
   */
  async fetchMessages(accountId: string, sequence: string = '1:*', limit?: number) {
    const service = this.services.get(accountId);
    
    if (!service) {
      throw new Error(`Account ${accountId} not found`);
    }

    return service.fetchMessages(sequence, limit);
  }

  /**
   * Fetch messages from all accounts
   */
  async fetchAllMessages(limit?: number) {
    const allMessages = [];
    
    for (const [accountId, service] of this.services.entries()) {
      try {
        const messages = await service.fetchMessages('1:*', limit);
        allMessages.push({
          accountId,
          accountName: service.getAccountInfo().name,
          messages,
        });
      } catch (error) {
        console.error(`Error fetching messages from ${accountId}:`, error);
      }
    }
    
    return allMessages;
  }

  /**
   * Start IDLE mode for a specific account
   */
  async startIdle(accountId: string): Promise<void> {
    const service = this.services.get(accountId);
    
    if (!service) {
      throw new Error(`Account ${accountId} not found`);
    }

    await service.startIdle();
  }

  /**
   * Stop IDLE mode for a specific account
   */
  async stopIdle(accountId: string): Promise<void> {
    const service = this.services.get(accountId);
    
    if (!service) {
      throw new Error(`Account ${accountId} not found`);
    }

    await service.stopIdle();
  }

  /**
   * Start IDLE mode for all accounts
   */
  async startAllIdle(): Promise<void> {
    for (const service of this.services.values()) {
      try {
        await service.startIdle();
      } catch (error) {
        console.error('Error starting IDLE:', error);
      }
    }
  }

  /**
   * Stop IDLE mode for all accounts
   */
  async stopAllIdle(): Promise<void> {
    for (const service of this.services.values()) {
      try {
        await service.stopIdle();
      } catch (error) {
        console.error('Error stopping IDLE:', error);
      }
    }
  }

  /**
   * Disconnect all accounts
   */
  async disconnectAll(): Promise<void> {
    console.log('Disconnecting all IMAP accounts...');
    
    for (const service of this.services.values()) {
      try {
        await service.disconnect();
      } catch (error) {
        console.error('Error disconnecting:', error);
      }
    }
    
    this.services.clear();
    this.isInitialized = false;
    console.log('All accounts disconnected');
  }

  /**
   * Get account count
   */
  getAccountCount(): number {
    return this.services.size;
  }
}

// Singleton instance
export const imapManager = new ImapManager();

