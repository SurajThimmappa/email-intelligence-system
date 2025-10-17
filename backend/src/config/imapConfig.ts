import { ImapFlow, ImapFlowOptions } from 'imapflow';
import dotenv from 'dotenv';

dotenv.config();

/**
 * IMAP Account Configuration Interface
 */
export interface ImapAccountConfig {
  id: string;
  name: string;
  host: string;
  port: number;
  secure: boolean;
  auth: {
    user: string;
    pass: string;
  };
  enabled: boolean;
}

/**
 * IMAP Global Configuration
 */
export interface ImapGlobalConfig {
  idleEnabled: boolean;
  idleTimeout: number;
  reconnectDelay: number;
}

/**
 * Load IMAP account configuration from environment variables
 */
const loadAccountConfig = (accountNumber: number): ImapAccountConfig | null => {
  const prefix = `IMAP_ACCOUNT${accountNumber}`;
  
  const enabled = process.env[`${prefix}_ENABLED`] === 'true';
  const user = process.env[`${prefix}_USER`];
  const password = process.env[`${prefix}_PASSWORD`];
  const host = process.env[`${prefix}_HOST`];

  // Skip if account is not enabled or missing required fields
  if (!enabled || !user || !password || !host) {
    return null;
  }

  return {
    id: `account${accountNumber}`,
    name: process.env[`${prefix}_NAME`] || `Account ${accountNumber}`,
    host,
    port: Number(process.env[`${prefix}_PORT`]) || 993,
    secure: process.env[`${prefix}_SECURE`] !== 'false',
    auth: {
      user,
      pass: password,
    },
    enabled: true,
  };
};

/**
 * Load all configured IMAP accounts
 */
export const loadImapAccounts = (): ImapAccountConfig[] => {
  const accounts: ImapAccountConfig[] = [];
  
  // Try to load up to 10 accounts
  for (let i = 1; i <= 10; i++) {
    const account = loadAccountConfig(i);
    if (account) {
      accounts.push(account);
      console.log(`✅ Loaded IMAP account: ${account.name} (${account.auth.user})`);
    }
  }

  if (accounts.length === 0) {
    console.warn('⚠️  No IMAP accounts configured');
  } else {
    console.log(`📧 Total IMAP accounts loaded: ${accounts.length}`);
  }

  return accounts;
};

/**
 * Load global IMAP configuration
 */
export const loadGlobalConfig = (): ImapGlobalConfig => {
  return {
    idleEnabled: process.env.IMAP_IDLE_ENABLED !== 'false',
    idleTimeout: Number(process.env.IMAP_IDLE_TIMEOUT) || 600000, // 10 minutes default
    reconnectDelay: Number(process.env.IMAP_RECONNECT_DELAY) || 5000, // 5 seconds default
  };
};

/**
 * Create ImapFlow client from account configuration
 */
export const createImapClient = (account: ImapAccountConfig): ImapFlow => {
  const options: ImapFlowOptions = {
    host: account.host,
    port: account.port,
    secure: account.secure,
    auth: account.auth,
    logger: false, // Set to console for debugging
    emitLogs: false,
  };

  return new ImapFlow(options);
};

/**
 * Validate IMAP account configuration
 */
export const validateAccountConfig = (account: ImapAccountConfig): boolean => {
  if (!account.host || !account.auth.user || !account.auth.pass) {
    console.error(`❌ Invalid configuration for account: ${account.name}`);
    return false;
  }
  return true;
};

/**
 * Get account by ID
 */
export const getAccountById = (accountId: string): ImapAccountConfig | undefined => {
  const accounts = loadImapAccounts();
  return accounts.find(acc => acc.id === accountId);
};

/**
 * Get all enabled accounts
 */
export const getEnabledAccounts = (): ImapAccountConfig[] => {
  return loadImapAccounts().filter(acc => acc.enabled);
};

// Export loaded accounts and global config
export const IMAP_ACCOUNTS = loadImapAccounts();
export const GLOBAL_CONFIG = loadGlobalConfig();

