# EmailService Class Documentation

Comprehensive guide for using the `EmailService` class - a powerful email management system with real-time monitoring.

## 🌟 Features

- ✅ **Multiple IMAP Accounts** - Connect to unlimited email accounts
- ✅ **Last 30 Days Auto-Fetch** - Automatically fetches recent emails on startup
- ✅ **Persistent IDLE Mode** - Real-time email notifications
- ✅ **EventEmitter Architecture** - React to email events programmatically
- ✅ **Advanced Search** - Search by date, sender, subject, flags, etc.
- ✅ **Automatic Reconnection** - Handles disconnects gracefully
- ✅ **Rich Email Data** - Full envelope, flags, structure, and metadata

## 📖 Table of Contents

1. [Quick Start](#quick-start)
2. [API Endpoints](#api-endpoints)
3. [Event System](#event-system)
4. [Usage Examples](#usage-examples)
5. [Search Capabilities](#search-capabilities)
6. [Email Message Format](#email-message-format)

## 🚀 Quick Start

### 1. Configure Accounts (Already Done!)

The EmailService automatically uses accounts from your `.env` file:

```env
IMAP_ACCOUNT1_ENABLED=true
IMAP_ACCOUNT2_ENABLED=true
```

### 2. Start the Server

```bash
cd backend
pnpm dev
```

### 3. Watch the Magic ✨

```
📧 Initializing EmailService...
✅ [Gmail Primary] Connected
📥 Fetched 127 email(s) from Gmail Primary
🔄 IDLE mode started: Gmail Primary
✅ [Outlook Work] Connected
📥 Fetched 84 email(s) from Outlook Work
🔄 IDLE mode started: Outlook Work
✨ Email Service Ready!
   2 account(s) connected and monitoring for new emails
```

### 4. Send a Test Email

Send an email to one of your configured accounts and watch:

```
📧 NEW EMAIL RECEIVED
   Account: Gmail Primary
   From: John Doe (john@example.com)
   Subject: Test Email
   Date: 1/15/2024, 10:30:00 AM
   Read: No
```

## 📡 API Endpoints

All endpoints are available at `/api/emails/*`

### Get Service Status

```bash
GET /api/emails/status
```

Response:
```json
{
  "status": "success",
  "isInitialized": true,
  "accountCount": 2,
  "accounts": [
    {
      "accountId": "account1",
      "accountName": "Gmail Primary",
      "email": "user@gmail.com",
      "isConnected": true,
      "isIdling": true,
      "mailbox": "INBOX"
    }
  ]
}
```

### Get All Configured Accounts

```bash
GET /api/emails/accounts
```

### Fetch Last 30 Days (Specific Account)

```bash
GET /api/emails/last30days/:accountId
```

Example:
```bash
curl http://localhost:4000/api/emails/last30days/account1
```

Response:
```json
{
  "status": "success",
  "accountId": "account1",
  "count": 127,
  "period": "30 days",
  "emails": [ /* array of emails */ ]
}
```

### Fetch Last 30 Days (All Accounts)

```bash
GET /api/emails/last30days
```

Response:
```json
{
  "status": "success",
  "period": "30 days",
  "totalEmails": 211,
  "accounts": [
    {
      "accountId": "account1",
      "accountName": "Gmail Primary",
      "count": 127,
      "emails": [ /* emails */ ]
    },
    {
      "accountId": "account2",
      "accountName": "Outlook Work",
      "count": 84,
      "emails": [ /* emails */ ]
    }
  ]
}
```

### Get All Emails Sorted by Date

```bash
GET /api/emails/all?limit=50
```

Returns emails from all accounts sorted by date (most recent first).

### Search Emails (All Accounts)

```bash
POST /api/emails/search
Content-Type: application/json

{
  "since": "2024-01-01",
  "from": "boss@company.com",
  "subject": "meeting",
  "unseen": true
}
```

### Search Emails (Specific Account)

```bash
POST /api/emails/search/:accountId
Content-Type: application/json

{
  "since": "2024-01-10",
  "flagged": true
}
```

## 🎯 Event System

The EmailService extends `EventEmitter` and broadcasts various events.

### Available Events

| Event | Description | Data |
|-------|-------------|------|
| `newEmail` | New email received in real-time | `EmailMessage` object |
| `accountConnected` | Account successfully connected | `{ accountId, accountName }` |
| `accountDisconnected` | Account disconnected | `{ accountId, accountName }` |
| `error` | Error occurred | `{ accountId, accountName, error }` |
| `emailsFetched` | Emails fetched successfully | `{ accountId, accountName, count, criteria }` |
| `idleStarted` | IDLE mode started | `{ accountId, accountName }` |
| `initialized` | Service fully initialized | `{ accountCount, accounts }` |
| `shutdown` | Service shutting down | none |
| `newMessageCount` | New message count updated | `{ accountId, accountName, count }` |
| `messageDeleted` | Message deleted | `{ accountId, uid }` |
| `flagsUpdated` | Message flags updated | `{ accountId, uid, flags }` |

### Listening to Events

```typescript
import { emailService } from './services/emailService.js';

// Listen for new emails
emailService.on('newEmail', (email) => {
  console.log('New email!', email.envelope.subject);
  
  // Your custom logic here:
  // - Save to database
  // - Send push notification
  // - Trigger webhook
  // - Process attachments
  // - Auto-reply
});

// Listen for connection events
emailService.on('accountConnected', (data) => {
  console.log(`${data.accountName} connected`);
});

// Listen for errors
emailService.on('error', (data) => {
  console.error(`Error on ${data.accountName}:`, data.error);
  // Send alert, log to monitoring service, etc.
});

// Listen for fetch completion
emailService.on('emailsFetched', (data) => {
  console.log(`Fetched ${data.count} emails from ${data.accountName}`);
});
```

## 💻 Usage Examples

### Example 1: Get Latest Emails on Demand

```typescript
import { emailService } from './services/emailService.js';

// Get last 30 days from specific account
const emails = await emailService.fetchLast30Days('account1');
console.log(`Found ${emails.length} emails`);

// Get all emails from all accounts
const allEmails = await emailService.fetchAllLast30Days();
for (const [accountId, emails] of allEmails) {
  console.log(`${accountId}: ${emails.length} emails`);
}

// Get sorted emails (most recent first)
const sorted = await emailService.getAllEmailsSorted(20); // limit to 20
```

### Example 2: Search for Specific Emails

```typescript
// Search for unread emails from a specific sender
const results = await emailService.searchAllAccounts({
  from: 'boss@company.com',
  unseen: true,
  since: new Date('2024-01-01')
});

// Search for flagged emails
const flagged = await emailService.fetchEmailsByCriteria('account1', {
  flagged: true
});

// Search by subject
const meetings = await emailService.searchAllAccounts({
  subject: 'meeting',
  since: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // last 7 days
});
```

### Example 3: Real-Time Email Processing

```typescript
// Process new emails automatically
emailService.on('newEmail', async (email) => {
  // Check if email is from important sender
  const importantSenders = ['boss@company.com', 'client@company.com'];
  const fromAddress = email.envelope.from[0]?.address;
  
  if (importantSenders.includes(fromAddress)) {
    console.log('⭐ Important email received!');
    
    // Send notification
    await sendPushNotification({
      title: 'Important Email',
      body: email.envelope.subject,
      from: email.envelope.from[0]?.name
    });
  }
  
  // Auto-categorize based on subject
  if (email.envelope.subject.includes('invoice')) {
    await saveToDatabase('invoices', email);
  } else if (email.envelope.subject.includes('order')) {
    await saveToDatabase('orders', email);
  }
});
```

### Example 4: Monitor Service Status

```typescript
// Get connection status
const status = emailService.getStatus();
console.log(`Connected accounts: ${status.length}`);

status.forEach(account => {
  console.log(`${account.accountName}:`);
  console.log(`  Connected: ${account.isConnected}`);
  console.log(`  IDLE: ${account.isIdling}`);
  console.log(`  Mailbox: ${account.mailbox}`);
});

// Check if initialized
if (emailService.isServiceInitialized()) {
  console.log('Service is ready!');
}

// Get account count
console.log(`Managing ${emailService.getAccountCount()} accounts`);
```

### Example 5: Express Route with EmailService

```typescript
import { Router } from 'express';
import { emailService } from '../services/emailService.js';

const router = Router();

router.get('/my-emails', async (req, res) => {
  try {
    // Get emails from specific account
    const accountId = req.query.account as string || 'account1';
    const emails = await emailService.fetchLast30Days(accountId);
    
    // Filter unread
    const unread = emails.filter(e => !e.isRead);
    
    res.json({
      total: emails.length,
      unread: unread.length,
      emails: emails.slice(0, 10) // return first 10
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
```

## 🔍 Search Capabilities

The `EmailSearchCriteria` interface supports:

```typescript
interface EmailSearchCriteria {
  since?: Date;        // Emails after this date
  before?: Date;       // Emails before this date
  from?: string;       // From address contains
  to?: string;         // To address contains
  subject?: string;    // Subject contains
  unseen?: boolean;    // Unread emails
  seen?: boolean;      // Read emails
  flagged?: boolean;   // Flagged/starred emails
}
```

### Search Examples

```bash
# Find unread emails from last week
POST /api/emails/search
{
  "since": "2024-01-08",
  "unseen": true
}

# Find emails from specific sender
POST /api/emails/search
{
  "from": "john@example.com"
}

# Find flagged emails about "meeting"
POST /api/emails/search
{
  "subject": "meeting",
  "flagged": true
}

# Find emails in date range
POST /api/emails/search
{
  "since": "2024-01-01",
  "before": "2024-01-31"
}
```

## 📧 Email Message Format

Each email is returned as an `EmailMessage` object:

```typescript
{
  uid: number;                    // Unique ID
  accountId: string;              // Account ID
  accountName: string;            // Account name
  messageId?: string;             // Email message ID
  flags: Set<string>;             // IMAP flags
  internalDate?: Date;            // Server date
  size?: number;                  // Size in bytes
  envelope: {
    date: Date;                   // Send date
    subject: string;              // Subject line
    from: Array<{                 // Sender(s)
      name: string;
      address: string;
    }>;
    to?: Array<{                  // Recipients
      name: string;
      address: string;
    }>;
    cc?: Array<{                  // CC recipients
      name: string;
      address: string;
    }>;
    replyTo?: Array<{             // Reply-to addresses
      name: string;
      address: string;
    }>;
  };
  bodyStructure?: any;            // MIME structure
  isRead: boolean;                // Has \Seen flag
  isAnswered: boolean;            // Has \Answered flag
  isFlagged: boolean;             // Has \Flagged flag
  isDraft: boolean;               // Has \Draft flag
}
```

### Example Email Object

```json
{
  "uid": 12345,
  "accountId": "account1",
  "accountName": "Gmail Primary",
  "messageId": "<abc123@mail.gmail.com>",
  "flags": ["\\Seen"],
  "internalDate": "2024-01-15T10:30:00.000Z",
  "size": 15234,
  "envelope": {
    "date": "2024-01-15T10:25:00.000Z",
    "subject": "Q4 Meeting Notes",
    "from": [
      {
        "name": "John Doe",
        "address": "john@example.com"
      }
    ],
    "to": [
      {
        "name": "You",
        "address": "you@gmail.com"
      }
    ],
    "cc": []
  },
  "isRead": true,
  "isAnswered": false,
  "isFlagged": false,
  "isDraft": false
}
```

## 🎨 Integration Ideas

### 1. WebSocket Broadcasting

```typescript
import { Server } from 'socket.io';

const io = new Server(httpServer);

emailService.on('newEmail', (email) => {
  // Broadcast to all connected clients
  io.emit('newEmail', {
    from: email.envelope.from[0]?.address,
    subject: email.envelope.subject,
    date: email.envelope.date
  });
});
```

### 2. Database Integration

```typescript
import { database } from './database.js';

emailService.on('newEmail', async (email) => {
  await database.emails.insert({
    accountId: email.accountId,
    subject: email.envelope.subject,
    from: email.envelope.from[0]?.address,
    date: email.envelope.date,
    isRead: email.isRead,
    body: email.bodyStructure
  });
});
```

### 3. Notification System

```typescript
import { notificationService } from './notifications.js';

emailService.on('newEmail', async (email) => {
  if (!email.isRead) {
    await notificationService.send({
      type: 'email',
      title: `New email from ${email.envelope.from[0]?.name}`,
      body: email.envelope.subject,
      priority: email.isFlagged ? 'high' : 'normal'
    });
  }
});
```

### 4. Email Analytics

```typescript
const emailStats = {
  totalReceived: 0,
  byAccount: {},
  bySender: {}
};

emailService.on('newEmail', (email) => {
  emailStats.totalReceived++;
  emailStats.byAccount[email.accountId] = 
    (emailStats.byAccount[email.accountId] || 0) + 1;
  
  const sender = email.envelope.from[0]?.address;
  emailStats.bySender[sender] = 
    (emailStats.bySender[sender] || 0) + 1;
});
```

## 🛠️ Advanced Usage

### Custom Event Handlers

```typescript
class MyEmailHandler {
  constructor() {
    this.setupListeners();
  }
  
  setupListeners() {
    emailService.on('newEmail', this.handleNewEmail.bind(this));
    emailService.on('error', this.handleError.bind(this));
  }
  
  async handleNewEmail(email) {
    // Your custom processing
    console.log('Processing:', email.envelope.subject);
  }
  
  async handleError(data) {
    // Your error handling
    console.error('Email service error:', data.error);
  }
}

const handler = new MyEmailHandler();
```

### Graceful Shutdown

```typescript
process.on('SIGTERM', async () => {
  console.log('Shutting down...');
  await emailService.disconnectAll();
  process.exit(0);
});
```

## 📊 Performance Tips

1. **Limit Results**: Use `limit` parameter when fetching emails
2. **Specific Searches**: Use specific criteria to reduce search scope
3. **Monitor Events**: Don't fetch unnecessarily, use events
4. **Connection Pooling**: Service manages connections efficiently

## 🐛 Troubleshooting

### Service Not Initialized

```typescript
if (!emailService.isServiceInitialized()) {
  await emailService.initialize();
}
```

### Check Connection Status

```typescript
const status = emailService.getStatus();
const disconnected = status.filter(s => !s.isConnected);
if (disconnected.length > 0) {
  console.warn('Some accounts disconnected:', disconnected);
}
```

### Event Debugging

```typescript
// Log all events
emailService.onAny((event, ...args) => {
  console.log(`Event: ${event}`, args);
});
```

---

## 🎉 Summary

The `EmailService` class provides:

✅ **Automatic** last 30 days email fetching  
✅ **Real-time** email notifications via IDLE  
✅ **Multi-account** support out of the box  
✅ **Event-driven** architecture for easy integration  
✅ **Powerful** search and filtering capabilities  
✅ **Resilient** with auto-reconnection  

Start building amazing email-powered applications! 🚀

