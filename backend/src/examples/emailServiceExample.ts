/**
 * EmailService Usage Examples
 * 
 * This file demonstrates various ways to use the EmailService class
 * for building email-powered applications.
 */

import { emailService, EmailMessage } from '../services/emailService.js';

// ============================================
// Example 1: Listen for New Emails in Real-Time
// ============================================

export function setupRealTimeEmailMonitoring() {
  console.log('Setting up real-time email monitoring...');

  emailService.on('newEmail', (email: EmailMessage) => {
    console.log('\n🔔 NEW EMAIL NOTIFICATION');
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    console.log(`📧 Account: ${email.accountName}`);
    console.log(`👤 From: ${email.envelope.from[0]?.name} <${email.envelope.from[0]?.address}>`);
    console.log(`📝 Subject: ${email.envelope.subject}`);
    console.log(`📅 Date: ${email.envelope.date.toLocaleString()}`);
    console.log(`📖 Read: ${email.isRead ? '✓' : '✗'}`);
    console.log(`⭐ Flagged: ${email.isFlagged ? '✓' : '✗'}`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);

    // Your custom logic here:
    // - Save to database
    // - Send push notification
    // - Trigger workflow
    // - Send to webhook
  });
}

// ============================================
// Example 2: Fetch Last 30 Days on Demand
// ============================================

export async function fetchRecentEmails() {
  console.log('Fetching last 30 days of emails...\n');

  try {
    // Fetch from all accounts
    const allEmails = await emailService.fetchAllLast30Days();

    for (const [accountId, emails] of allEmails) {
      const account = emailService.getAccount(accountId);
      console.log(`\n📬 ${account?.name}: ${emails.length} emails`);

      // Show first 3 emails
      emails.slice(0, 3).forEach((email, index) => {
        console.log(`  ${index + 1}. ${email.envelope.subject}`);
        console.log(`     From: ${email.envelope.from[0]?.address}`);
        console.log(`     Date: ${email.envelope.date.toLocaleDateString()}`);
      });
    }
  } catch (error) {
    console.error('Error fetching emails:', error);
  }
}

// ============================================
// Example 3: Search for Specific Emails
// ============================================

export async function searchEmailsBySubject(searchTerm: string) {
  console.log(`\n🔍 Searching for emails with subject: "${searchTerm}"\n`);

  try {
    const results = await emailService.searchAllAccounts({
      subject: searchTerm,
    });

    let totalFound = 0;

    for (const [accountId, emails] of results) {
      const account = emailService.getAccount(accountId);
      
      if (emails.length > 0) {
        console.log(`\n📧 ${account?.name}: ${emails.length} result(s)`);
        totalFound += emails.length;

        emails.forEach((email, index) => {
          console.log(`  ${index + 1}. ${email.envelope.subject}`);
          console.log(`     From: ${email.envelope.from[0]?.address}`);
          console.log(`     Date: ${email.envelope.date.toLocaleDateString()}`);
        });
      }
    }

    console.log(`\n✅ Total found: ${totalFound} email(s)`);
  } catch (error) {
    console.error('Search failed:', error);
  }
}

// ============================================
// Example 4: Find Unread Emails from Important Senders
// ============================================

export async function findImportantUnreadEmails() {
  const importantSenders = [
    'boss@company.com',
    'client@important.com',
    'hr@company.com',
  ];

  console.log('\n⭐ Finding unread emails from important senders...\n');

  try {
    const allEmails = await emailService.getAllEmailsSorted();
    
    const importantUnread = allEmails.filter(email => {
      const fromAddress = email.envelope.from[0]?.address?.toLowerCase();
      return !email.isRead && 
             importantSenders.some(sender => fromAddress?.includes(sender));
    });

    console.log(`Found ${importantUnread.length} important unread email(s):\n`);

    importantUnread.forEach((email, index) => {
      console.log(`${index + 1}. [${email.accountName}] ${email.envelope.subject}`);
      console.log(`   From: ${email.envelope.from[0]?.address}`);
      console.log(`   Date: ${email.envelope.date.toLocaleString()}\n`);
    });
  } catch (error) {
    console.error('Error:', error);
  }
}

// ============================================
// Example 5: Email Statistics
// ============================================

export async function getEmailStatistics() {
  console.log('\n📊 Email Statistics (Last 30 Days)\n');

  try {
    const allEmails = await emailService.getAllEmailsSorted();

    // Total emails
    console.log(`📧 Total Emails: ${allEmails.length}`);

    // Unread count
    const unreadCount = allEmails.filter(e => !e.isRead).length;
    console.log(`📖 Unread: ${unreadCount}`);

    // Flagged count
    const flaggedCount = allEmails.filter(e => e.isFlagged).length;
    console.log(`⭐ Flagged: ${flaggedCount}`);

    // By account
    const byAccount: Record<string, number> = {};
    allEmails.forEach(email => {
      byAccount[email.accountName] = (byAccount[email.accountName] || 0) + 1;
    });

    console.log('\n📬 By Account:');
    Object.entries(byAccount).forEach(([account, count]) => {
      console.log(`   ${account}: ${count} emails`);
    });

    // Top senders
    const bySender: Record<string, number> = {};
    allEmails.forEach(email => {
      const sender = email.envelope.from[0]?.address || 'unknown';
      bySender[sender] = (bySender[sender] || 0) + 1;
    });

    const topSenders = Object.entries(bySender)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    console.log('\n👥 Top 5 Senders:');
    topSenders.forEach(([sender, count], index) => {
      console.log(`   ${index + 1}. ${sender}: ${count} emails`);
    });

    // Emails by day
    const today = new Date();
    const last7Days = allEmails.filter(email => {
      const emailDate = new Date(email.envelope.date);
      const daysDiff = Math.floor((today.getTime() - emailDate.getTime()) / (1000 * 60 * 60 * 24));
      return daysDiff <= 7;
    });

    console.log(`\n📅 Last 7 Days: ${last7Days.length} emails`);

  } catch (error) {
    console.error('Error getting statistics:', error);
  }
}

// ============================================
// Example 6: Monitor Service Status
// ============================================

export function monitorServiceStatus() {
  console.log('\n🔍 Email Service Status\n');

  const status = emailService.getStatus();

  console.log(`Service Initialized: ${emailService.isServiceInitialized() ? '✓' : '✗'}`);
  console.log(`Connected Accounts: ${emailService.getAccountCount()}\n`);

  status.forEach((account, index) => {
    console.log(`${index + 1}. ${account.accountName} (${account.email})`);
    console.log(`   Status: ${account.isConnected ? '🟢 Connected' : '🔴 Disconnected'}`);
    console.log(`   IDLE: ${account.isIdling ? '✓' : '✗'}`);
    console.log(`   Mailbox: ${account.mailbox}`);
    if (account.lastError) {
      console.log(`   Last Error: ${account.lastError}`);
    }
    console.log();
  });
}

// ============================================
// Example 7: Custom Email Processing
// ============================================

export class EmailProcessor {
  private processedCount = 0;

  constructor() {
    this.setupListeners();
  }

  private setupListeners() {
    emailService.on('newEmail', this.processEmail.bind(this));
  }

  private async processEmail(email: EmailMessage) {
    this.processedCount++;
    
    console.log(`\n🔄 Processing email #${this.processedCount}`);

    // Example 1: Auto-tag by subject
    if (email.envelope.subject.toLowerCase().includes('invoice')) {
      console.log('   🏷️  Tagged as: INVOICE');
      // Save to invoices database
    }

    // Example 2: Priority detection
    if (email.isFlagged || email.envelope.subject.includes('URGENT')) {
      console.log('   ⚠️  Priority: HIGH');
      // Send urgent notification
    }

    // Example 3: Auto-categorize by sender domain
    const senderDomain = email.envelope.from[0]?.address.split('@')[1];
    if (senderDomain === 'company.com') {
      console.log('   🏢 Category: INTERNAL');
    } else {
      console.log('   🌐 Category: EXTERNAL');
    }

    // Example 4: Detect attachments
    if (email.bodyStructure) {
      console.log('   📎 Has attachments: checking...');
      // Process attachments
    }

    console.log('   ✅ Processing complete\n');
  }

  getProcessedCount(): number {
    return this.processedCount;
  }
}

// ============================================
// Example 8: Event-Driven Workflow
// ============================================

export class EmailWorkflow {
  constructor() {
    this.setupWorkflow();
  }

  private setupWorkflow() {
    // Step 1: Service initialized
    emailService.on('initialized', (data) => {
      console.log(`\n✨ Workflow: Service initialized with ${data.accountCount} account(s)`);
      this.onServiceReady();
    });

    // Step 2: Account connected
    emailService.on('accountConnected', (data) => {
      console.log(`✅ Workflow: ${data.accountName} connected`);
    });

    // Step 3: Emails fetched
    emailService.on('emailsFetched', (data) => {
      console.log(`📥 Workflow: Fetched ${data.count} emails from ${data.accountName}`);
      this.onEmailsFetched(data);
    });

    // Step 4: New email received
    emailService.on('newEmail', (email) => {
      console.log(`📧 Workflow: New email received`);
      this.onNewEmail(email);
    });

    // Error handling
    emailService.on('error', (data) => {
      console.error(`❌ Workflow: Error on ${data.accountName}`);
      this.onError(data);
    });
  }

  private onServiceReady() {
    console.log('   → Running initial sync...');
  }

  private onEmailsFetched(data: any) {
    console.log(`   → Processing ${data.count} emails...`);
  }

  private onNewEmail(email: EmailMessage) {
    console.log(`   → Triggering notifications...`);
  }

  private onError(data: any) {
    console.log(`   → Attempting recovery...`);
  }
}

// ============================================
// Main Demo Function
// ============================================

export async function runEmailServiceDemo() {
  console.log('\n╔═══════════════════════════════════════════╗');
  console.log('║   EmailService Usage Examples Demo       ║');
  console.log('╚═══════════════════════════════════════════╝\n');

  // Wait for service to be ready
  if (!emailService.isServiceInitialized()) {
    console.log('Waiting for EmailService to initialize...\n');
    await new Promise(resolve => {
      emailService.once('initialized', resolve);
    });
  }

  // Run examples
  try {
    // 1. Setup monitoring
    setupRealTimeEmailMonitoring();

    // 2. Check status
    monitorServiceStatus();

    // 3. Fetch recent emails
    await fetchRecentEmails();

    // 4. Search example
    await searchEmailsBySubject('meeting');

    // 5. Find important unread
    await findImportantUnreadEmails();

    // 6. Show statistics
    await getEmailStatistics();

    console.log('\n✅ Demo completed!\n');
    console.log('The service is now monitoring for new emails in real-time.');
    console.log('Send a test email to see instant notifications.\n');

  } catch (error) {
    console.error('Demo error:', error);
  }
}

// ============================================
// Export for use in other files
// ============================================

export default {
  setupRealTimeEmailMonitoring,
  fetchRecentEmails,
  searchEmailsBySubject,
  findImportantUnreadEmails,
  getEmailStatistics,
  monitorServiceStatus,
  runEmailServiceDemo,
  EmailProcessor,
  EmailWorkflow,
};

