# Backend API

Express + TypeScript backend API server with comprehensive email management.

## 🚀 Quick Start

```bash
# Install dependencies
pnpm install

# Configure environment
cp .env.example .env
# Edit .env with your settings

# Run development server
pnpm dev

# Build for production
pnpm build

# Run production server
pnpm start
```

## 📦 Features

### Core Features
- ✅ TypeScript with strict mode
- ✅ Express.js web framework
- ✅ Hot reload with ts-node-dev
- ✅ ESLint + Prettier
- ✅ Environment variables with dotenv
- ✅ CORS enabled

### Email Features (EmailService)
- ✅ **Multiple IMAP Accounts** - Gmail, Outlook, and more
- ✅ **Auto-Fetch** - Last 30 days of emails on startup
- ✅ **Real-Time** - IDLE mode for instant notifications
- ✅ **EventEmitter** - React to email events
- ✅ **Advanced Search** - By date, sender, subject, flags
- ✅ **Auto-Reconnect** - Handles disconnections
- ✅ **AI Classification** 🤖 - Auto-categorize with OpenAI/Gemini
- ✅ **Smart Notifications** 🔔 - Slack & webhook alerts
- ✅ **RAG Reply Suggestions** 🔮 - Context-aware email replies (NEW!)

### Optional Integrations
- ⚙️ Elasticsearch client
- ⚙️ IMAP flow management
- ⚙️ Health check endpoints

## 📋 Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start development server with hot reload |
| `pnpm dev:nodemon` | Start with nodemon |
| `pnpm build` | Build TypeScript to JavaScript |
| `pnpm start` | Start production server |
| `pnpm lint` | Run ESLint |
| `pnpm lint:fix` | Fix ESLint errors |
| `pnpm format` | Format code with Prettier |

## 🌐 API Endpoints

### Health & Status
- `GET /` - Welcome message
- `GET /health` - Health check

### General API
- `GET /api` - API status
- `GET /api/items` - Get items
- `POST /api/items` - Create item

### EmailService (Primary) - `/api/emails`
- `GET /status` - Service and account status
- `GET /accounts` - All configured accounts
- `GET /last30days` - Last 30 days from all accounts
- `GET /last30days/:accountId` - Last 30 days from specific account
- `GET /all?limit=50` - All emails sorted by date
- `POST /search` - Search across all accounts
- `POST /search/:accountId` - Search specific account

### RAG Reply Suggestions - `/api/rag`
- `POST /suggest-reply` - Get AI-suggested reply with context
- `POST /search` - Search knowledge base
- `GET /status` - Service status
- `POST /load-knowledge` - Load product knowledge base

### IMAP Management (Legacy) - `/api/email`
- `GET /accounts` - List accounts
- `GET /status` - Connection status
- `GET /messages/:accountId` - Fetch messages

## ⚙️ Configuration

### Environment Variables

Create `.env` file:

```env
PORT=4000
NODE_ENV=development

# IMAP Account 1 (Gmail)
IMAP_ACCOUNT1_NAME=Gmail Primary
IMAP_ACCOUNT1_HOST=imap.gmail.com
IMAP_ACCOUNT1_PORT=993
IMAP_ACCOUNT1_USER=your-email@gmail.com
IMAP_ACCOUNT1_PASSWORD=your-app-password
IMAP_ACCOUNT1_SECURE=true
IMAP_ACCOUNT1_ENABLED=true

# IMAP Account 2 (Outlook)
IMAP_ACCOUNT2_NAME=Outlook Work
IMAP_ACCOUNT2_HOST=outlook.office365.com
IMAP_ACCOUNT2_PORT=993
IMAP_ACCOUNT2_USER=your-email@outlook.com
IMAP_ACCOUNT2_PASSWORD=your-password
IMAP_ACCOUNT2_SECURE=true
IMAP_ACCOUNT2_ENABLED=true

# IMAP Global Settings
IMAP_IDLE_ENABLED=true
IMAP_IDLE_TIMEOUT=600000
IMAP_RECONNECT_DELAY=5000

# Elasticsearch (for search)
ELASTICSEARCH_NODE=http://localhost:9200

# AI Classification (OpenAI or Gemini)
OPENAI_API_KEY=sk-your-key-here
# OR
GEMINI_API_KEY=your-gemini-key

# Notifications
SLACK_BOT_TOKEN=xoxb-your-token
SLACK_CHANNEL_ID=C01234567
WEBHOOK_URL=https://webhook.site/your-unique-url

# RAG Service (ChromaDB)
CHROMA_URL=http://localhost:8000
```

## 📚 Documentation

- **EmailService Guide** - `EMAIL_SERVICE_GUIDE.md`
- **IMAP Setup** - `IMAP_GUIDE.md`
- **AI Classification** - `../AI_CLASSIFICATION_GUIDE.md`
- **Slack & Webhooks** - `../SLACK_WEBHOOK_GUIDE.md`
- **RAG Reply Suggestions** - `../RAG_REPLY_GUIDE.md` 🆕
- **Elasticsearch** - `../ELASTICSEARCH_GUIDE.md`
- **Quick Start** - `QUICK_START.md`
- **Setup Guide** - `SETUP.md`

## 🔌 EmailService Usage

### In Your Code

```typescript
import { emailService } from './services/emailService.js';

// Listen for new emails
emailService.on('newEmail', (email) => {
  console.log('New email:', email.envelope.subject);
  // Your logic here
});

// Fetch last 30 days
const emails = await emailService.fetchLast30Days('account1');

// Search emails
const results = await emailService.searchAllAccounts({
  from: 'boss@company.com',
  unseen: true
});

// Get status
const status = emailService.getStatus();
```

### Via API

```bash
# Get service status
curl http://localhost:4000/api/emails/status

# Fetch last 30 days
curl http://localhost:4000/api/emails/last30days

# Search emails
curl -X POST http://localhost:4000/api/emails/search \
  -H "Content-Type: application/json" \
  -d '{"from":"john@example.com","unseen":true}'
```

## 🎯 Project Structure

```
backend/
├── src/
│   ├── config/
│   │   ├── imapConfig.ts        # Multi-account IMAP config
│   │   ├── imap.ts              # IMAP helpers (legacy)
│   │   └── elasticsearch.ts     # Elasticsearch config
│   ├── services/
│   │   ├── emailService.ts      # Main EmailService class ⭐
│   │   ├── imapService.ts       # Single account IMAP
│   │   └── imapManager.ts       # Multi-account manager
│   ├── routes/
│   │   ├── health.ts            # Health check
│   │   ├── api.ts               # General API
│   │   ├── emailService.ts      # EmailService routes ⭐
│   │   ├── email.ts             # IMAP routes (legacy)
│   │   └── elasticsearch.ts     # Elasticsearch routes
│   ├── examples/
│   │   └── emailServiceExample.ts # Usage examples
│   └── index.ts                 # Main server file
├── .env                         # Environment variables
├── .env.example                 # Environment template
├── package.json
├── tsconfig.json
├── .eslintrc.json
├── nodemon.json
└── README.md
```

## 🔥 What Happens on Startup

```
🚀 Server is running on http://localhost:4000
Environment: development

📧 Initializing Email Service...

✅ [Gmail Primary] Connected
📥 Fetched 127 email(s) from Gmail Primary
🔄 IDLE mode started: Gmail Primary

✅ [Outlook Work] Connected  
📥 Fetched 84 email(s) from Outlook Work
🔄 IDLE mode started: Outlook Work

✨ Email Service Ready!
   2 account(s) connected and monitoring for new emails
```

Now send a test email:

```
📧 NEW EMAIL RECEIVED
   Account: Gmail Primary
   From: John Doe (john@example.com)
   Subject: Test Email
   Date: 1/15/2024, 10:30:00 AM
   Read: No
```

## 🛠️ Development

### Adding a New Route

```typescript
// src/routes/myRoute.ts
import { Router } from 'express';
const router = Router();

router.get('/', (req, res) => {
  res.json({ message: 'My route' });
});

export default router;
```

```typescript
// src/index.ts
import myRoute from './routes/myRoute.js';
app.use('/api/my-route', myRoute);
```

### Using EmailService Events

```typescript
// Listen to email events
emailService.on('newEmail', async (email) => {
  // Save to database
  await db.emails.insert(email);
  
  // Send notification
  await notifications.send({
    title: 'New Email',
    body: email.envelope.subject
  });
});
```

## 📊 Dependencies

### Runtime
- **express** - Web framework
- **cors** - CORS middleware
- **dotenv** - Environment variables
- **imapflow** - IMAP client
- **@elastic/elasticsearch** - Elasticsearch client
- **openai** - OpenAI API client
- **@google/generative-ai** - Google Gemini client
- **@slack/web-api** - Slack API client
- **axios** - HTTP client
- **chromadb** - Vector database client (RAG)

### Development
- **typescript** - TypeScript compiler
- **ts-node-dev** - TypeScript hot reload
- **nodemon** - File watcher
- **eslint** - Code linting
- **@typescript-eslint/*** - TypeScript ESLint
- **@types/*** - Type definitions

## 🐛 Troubleshooting

### Port Already in Use

```bash
# Windows
netstat -ano | findstr :4000
taskkill /PID <PID> /F

# Or change port in .env
PORT=4001
```

### IMAP Not Connecting

1. Check credentials in `.env`
2. For Gmail, use App Password (not regular password)
3. Enable IMAP in email provider settings
4. Check firewall/network settings

### Service Not Initializing

```bash
# Check if accounts are enabled
IMAP_ACCOUNT1_ENABLED=true

# Check logs for errors
pnpm dev
```

## 📝 License

ISC

## 👥 Support

For issues and questions:
- See `EMAIL_SERVICE_GUIDE.md` for detailed EmailService docs
- See `IMAP_GUIDE.md` for IMAP setup instructions
- Check `examples/emailServiceExample.ts` for code samples

---

**Ready to build email-powered applications!** 🚀📧
