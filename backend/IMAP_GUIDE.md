# IMAP Configuration Guide

Complete guide for setting up multiple IMAP accounts with real-time email monitoring using ImapFlow and IDLE mode.

## 📧 Features

- ✅ **Multiple Account Support** - Configure unlimited IMAP accounts
- ✅ **Persistent IDLE Mode** - Real-time email notifications
- ✅ **Automatic Reconnection** - Handles disconnections gracefully
- ✅ **Gmail & Outlook Support** - Pre-configured for popular providers
- ✅ **Event-Driven Architecture** - React to email events in real-time
- ✅ **RESTful API** - Access emails via HTTP endpoints

## 🔧 Configuration

### Step 1: Configure Environment Variables

Copy `.env.example` to `.env` and configure your accounts:

```env
# Account 1 - Gmail
IMAP_ACCOUNT1_NAME=Gmail Primary
IMAP_ACCOUNT1_HOST=imap.gmail.com
IMAP_ACCOUNT1_PORT=993
IMAP_ACCOUNT1_USER=your-email@gmail.com
IMAP_ACCOUNT1_PASSWORD=your-app-password
IMAP_ACCOUNT1_SECURE=true
IMAP_ACCOUNT1_ENABLED=true

# Account 2 - Outlook
IMAP_ACCOUNT2_NAME=Outlook Work
IMAP_ACCOUNT2_HOST=outlook.office365.com
IMAP_ACCOUNT2_PORT=993
IMAP_ACCOUNT2_USER=your-email@outlook.com
IMAP_ACCOUNT2_PASSWORD=your-password
IMAP_ACCOUNT2_SECURE=true
IMAP_ACCOUNT2_ENABLED=true

# Global IDLE Settings
IMAP_IDLE_ENABLED=true
IMAP_IDLE_TIMEOUT=600000
IMAP_RECONNECT_DELAY=5000
```

### Step 2: Gmail Setup (App Password Required)

1. **Enable 2-Factor Authentication**
   - Go to: https://myaccount.google.com/security
   - Enable 2-Step Verification

2. **Generate App Password**
   - Go to: https://myaccount.google.com/apppasswords
   - Select "Mail" and your device
   - Copy the 16-character password

3. **Update .env**
   ```env
   IMAP_ACCOUNT1_USER=your-email@gmail.com
   IMAP_ACCOUNT1_PASSWORD=xxxx xxxx xxxx xxxx  # App password
   ```

### Step 3: Outlook/Office 365 Setup

1. **Enable IMAP**
   - Go to Outlook settings → Mail → Sync email
   - Enable "Let devices and apps use IMAP"

2. **Update .env**
   ```env
   IMAP_ACCOUNT2_HOST=outlook.office365.com
   IMAP_ACCOUNT2_USER=your-email@outlook.com
   IMAP_ACCOUNT2_PASSWORD=your-regular-password
   ```

### Other Email Providers

#### Yahoo Mail
```env
IMAP_ACCOUNT3_HOST=imap.mail.yahoo.com
IMAP_ACCOUNT3_PORT=993
IMAP_ACCOUNT3_SECURE=true
```

#### iCloud Mail
```env
IMAP_ACCOUNT4_HOST=imap.mail.me.com
IMAP_ACCOUNT4_PORT=993
IMAP_ACCOUNT4_SECURE=true
```

#### ProtonMail Bridge
```env
IMAP_ACCOUNT5_HOST=127.0.0.1
IMAP_ACCOUNT5_PORT=1143
IMAP_ACCOUNT5_SECURE=false
```

## 🚀 Starting the Server

```bash
cd backend
pnpm dev
```

The server will automatically:
1. Load all configured accounts
2. Connect to each enabled account
3. Start IDLE mode for real-time monitoring
4. Log new emails as they arrive

Console output:
```
✅ Loaded IMAP account: Gmail Primary (user@gmail.com)
✅ Loaded IMAP account: Outlook Work (user@outlook.com)
📧 Total IMAP accounts loaded: 2
🚀 Initializing IMAP Manager...
✅ Account Gmail Primary added and connected
✅ [Gmail Primary] IDLE mode started
✅ Account Outlook Work added and connected
✅ [Outlook Work] IDLE mode started
✅ IMAP Manager initialized with 2 account(s)
```

## 📡 API Endpoints

### Get All Configured Accounts
```bash
GET /api/email/accounts
```

Response:
```json
{
  "status": "success",
  "count": 2,
  "accounts": [
    {
      "id": "account1",
      "name": "Gmail Primary",
      "email": "user@gmail.com",
      "host": "imap.gmail.com",
      "enabled": true
    },
    {
      "id": "account2",
      "name": "Outlook Work",
      "email": "user@outlook.com",
      "host": "outlook.office365.com",
      "enabled": true
    }
  ]
}
```

### Get Connection Status (All Accounts)
```bash
GET /api/email/status
```

Response:
```json
{
  "status": "success",
  "connectedAccounts": 2,
  "accounts": [
    {
      "accountId": "account1",
      "accountName": "Gmail Primary",
      "isConnected": true,
      "isIdling": true,
      "currentMailbox": "INBOX"
    },
    {
      "accountId": "account2",
      "accountName": "Outlook Work",
      "isConnected": true,
      "isIdling": true,
      "currentMailbox": "INBOX"
    }
  ]
}
```

### Get Status (Specific Account)
```bash
GET /api/email/status/:accountId
```

Example:
```bash
curl http://localhost:4000/api/email/status/account1
```

### Fetch Messages (Specific Account)
```bash
GET /api/email/messages/:accountId?limit=10
```

Example:
```bash
curl http://localhost:4000/api/email/messages/account1?limit=5
```

Response:
```json
{
  "status": "success",
  "accountId": "account1",
  "count": 5,
  "messages": [
    {
      "uid": 12345,
      "flags": ["\\Seen"],
      "envelope": {
        "date": "2024-01-15T10:30:00.000Z",
        "subject": "Meeting Tomorrow",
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
        ]
      }
    }
  ]
}
```

### Fetch Messages (All Accounts)
```bash
GET /api/email/messages?limit=10
```

Example:
```bash
curl http://localhost:4000/api/email/messages?limit=5
```

### Control IDLE Mode

#### Start IDLE (Specific Account)
```bash
POST /api/email/idle/start/:accountId
```

#### Stop IDLE (Specific Account)
```bash
POST /api/email/idle/stop/:accountId
```

#### Start IDLE (All Accounts)
```bash
POST /api/email/idle/start
```

#### Stop IDLE (All Accounts)
```bash
POST /api/email/idle/stop
```

## 🎯 Real-Time Email Events

The server emits events when emails arrive. You can see them in the console:

```
📧 New email received on account account1
   Subject: Important Meeting
   From: boss@company.com
```

### Programmatic Event Handling

You can listen to events in your code:

```typescript
import { imapManager } from './services/imapManager.js';

// Listen for new emails
imapManager.on('emailReceived', (data) => {
  console.log('New email!', data.message);
  // Send to database, notify users, etc.
});

// Listen for account events
imapManager.on('accountConnected', (data) => {
  console.log(`Account ${data.account} connected`);
});

imapManager.on('accountError', (data) => {
  console.error(`Error on ${data.account}:`, data.error);
});
```

## 🔍 How IDLE Mode Works

### What is IDLE?

IDLE is an IMAP extension that allows the server to push new email notifications to the client in real-time, instead of polling.

### Benefits

- **Real-time**: Get notified instantly when new emails arrive
- **Efficient**: No polling = less bandwidth and server load
- **Battery-friendly**: Persistent connection instead of frequent requests

### How Our Implementation Works

1. **Connection**: Server connects to each IMAP account
2. **IDLE Start**: Enters IDLE mode on INBOX
3. **Wait**: Connection stays open, server pushes updates
4. **Timeout**: After 10 minutes (configurable), IDLE restarts
5. **Reconnect**: Auto-reconnects if connection drops

### Configuration Options

```env
# Enable/disable IDLE mode globally
IMAP_IDLE_ENABLED=true

# How long to stay in IDLE before restart (milliseconds)
IMAP_IDLE_TIMEOUT=600000  # 10 minutes

# Delay before reconnecting after disconnect (milliseconds)
IMAP_RECONNECT_DELAY=5000  # 5 seconds
```

## 📊 Architecture

```
┌─────────────────────────────────────────┐
│           Express Server                │
└─────────────────┬───────────────────────┘
                  │
         ┌────────▼────────┐
         │  IMAP Manager   │ (Singleton)
         └────────┬────────┘
                  │
      ┌───────────┼───────────┐
      │           │           │
┌─────▼──────┐ ┌─▼───────┐ ┌─▼────────┐
│ IMAP       │ │ IMAP    │ │ IMAP     │
│ Service 1  │ │ Service │ │ Service  │
│ (Gmail)    │ │ 2       │ │ 3        │
│            │ │ (Outlook│ │ (Yahoo)  │
└────────────┘ └─────────┘ └──────────┘
     │              │            │
     │              │            │
  ┌──▼──┐        ┌──▼──┐      ┌──▼──┐
  │IDLE │        │IDLE │      │IDLE │
  └─────┘        └─────┘      └─────┘
```

## 🛠️ Troubleshooting

### Authentication Failed

**Gmail:**
- Make sure you're using an App Password, not your regular password
- 2FA must be enabled first

**Outlook:**
- Check if IMAP is enabled in settings
- Modern authentication might require App Password

### Connection Timeout

```env
# Increase timeout
IMAP_RECONNECT_DELAY=10000  # 10 seconds
```

### IDLE Not Working

1. Check if IDLE is enabled:
   ```env
   IMAP_IDLE_ENABLED=true
   ```

2. Some servers don't support IDLE - check server capabilities

3. Check console for error messages

### Account Not Loading

1. Verify all required fields are set in `.env`
2. Set `IMAP_ACCOUNTx_ENABLED=true`
3. Check console for loading messages
4. Validate credentials

### Firewall Issues

Make sure ports are open:
- Gmail: 993
- Outlook: 993
- Custom servers: Check provider documentation

## 🧪 Testing

### Test Connection
```bash
curl http://localhost:4000/api/email/status
```

### Test Message Fetching
```bash
curl http://localhost:4000/api/email/messages/account1?limit=1
```

### Send Test Email

Send an email to one of your configured accounts and watch the console for real-time notification:

```
📧 New email received on account account1
   Subject: Test Email
   From: test@example.com
```

## 🚀 Next Steps

1. **WebSocket Integration**: Push email notifications to frontend
2. **Database Storage**: Store emails in database
3. **Search Functionality**: Search emails across accounts
4. **Attachments**: Download and process attachments
5. **Email Sending**: Add SMTP support for sending
6. **Rules & Filters**: Automatically process incoming emails
7. **Notifications**: Push notifications to mobile devices

## 📝 Example Usage

```typescript
// In your application code
import { imapManager } from './services/imapManager.js';

// Get all messages from all accounts
const allMessages = await imapManager.fetchAllMessages(20);

// Get messages from specific account
const gmailMessages = await imapManager.fetchMessages('account1', '1:*', 10);

// Check status
const status = imapManager.getAllStatus();
console.log(`Connected accounts: ${status.length}`);

// Control IDLE mode
await imapManager.stopAllIdle();  // Stop monitoring
await imapManager.startAllIdle(); // Resume monitoring
```

## 🔐 Security Best Practices

1. **Never commit `.env` files** - Use `.env.example` as template
2. **Use App Passwords** - Don't use main account passwords
3. **Limit account permissions** - Create email-only accounts if possible
4. **Rotate passwords** - Change passwords periodically
5. **Monitor access** - Check account activity regularly
6. **Use environment-specific configs** - Different credentials per environment

---

Happy email monitoring! 📧🚀

