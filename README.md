# Full-Stack TypeScript Application

A modern full-stack application built with TypeScript, featuring a Node.js + Express backend with advanced email management and React + Vite frontend.

## 🚀 Tech Stack

### Backend
- **Node.js** - JavaScript runtime
- **Express** - Web framework
- **TypeScript** - Type-safe JavaScript
- **ImapFlow** - IMAP email client
- **Elasticsearch** - Search and analytics engine
- **OpenAI / Gemini** - AI email classification
- **dotenv** - Environment variable management
- **cors** - Cross-origin resource sharing

### Frontend
- **React 18** - UI library
- **Vite** - Build tool and dev server
- **TypeScript** - Type-safe JavaScript
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - Beautiful UI components
- **Axios** - HTTP client for API calls
- **Lucide React** - Modern icon library

### Development Tools
- **ESLint** - Code linting
- **Prettier** - Code formatting
- **pnpm** - Fast, disk space efficient package manager
- **Docker** - Containerization for Elasticsearch

## 🌟 Key Features

### 📧 Email Management
- **Multi-Account Support** - Connect unlimited Gmail, Outlook, and other IMAP accounts
- **Real-Time Monitoring** - IDLE mode for instant email notifications
- **Auto-Fetch** - Automatically fetches last 30 days of emails
- **Event-Driven** - React to email events programmatically

### 🔍 Elasticsearch Integration
- **Full-Text Search** - Search across all email content
- **Advanced Filters** - Filter by account, folder, date, flags
- **Auto-Indexing** - New emails automatically indexed
- **Analytics** - Email statistics and aggregations
- **Docker Setup** - Easy deployment with docker-compose

### 🤖 AI Email Classification
- **Auto-Classify** - Classify emails in real-time as they arrive
- **Smart Categories** - Interested, Meeting Booked, Not Interested, Spam, Out of Office
- **Dual AI Support** - Choose between OpenAI or Google Gemini
- **High Accuracy** - Powered by GPT-3.5/GPT-4 or Gemini Pro
- **Searchable** - Filter emails by classification category
- **Cost-Effective** - Only ~$0.50 per 1,000 emails with GPT-3.5

### 🔔 Smart Notifications (NEW!)
- **Slack Integration** - Rich messages to team channels
- **Webhook Support** - POST data to any endpoint
- **Auto-Notify** - Triggers on "Interested" emails
- **CRM Ready** - Connect to Zapier, Make, custom APIs
- **Real-Time Alerts** - Instant team notifications
- **Customizable** - Choose Slack, webhook, or both

### 🎯 Additional Features
- Health check endpoints
- Hot reload development
- Production-ready builds
- Comprehensive documentation

## 📁 Project Structure

```
.
├── backend/                # Backend API
│   ├── src/
│   │   ├── config/         # Configuration files
│   │   ├── services/       # Business logic services
│   │   │   ├── emailService.ts        # Email management ⭐
│   │   │   └── elasticsearchService.ts # Search service ⭐
│   │   ├── routes/         # API routes
│   │   └── index.ts        # Main server file
│   ├── package.json
│   ├── tsconfig.json
│   └── .eslintrc.json
├── frontend/              # Frontend React app
│   ├── src/
│   │   ├── App.tsx        # Main App component
│   │   ├── App.css        # App styles
│   │   ├── main.tsx       # Entry point
│   │   └── index.css      # Global styles
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── .eslintrc.json
├── docker-compose.yml     # Elasticsearch + Kibana setup ⭐
├── package.json           # Root workspace config
├── .prettierrc            # Prettier configuration
└── .gitignore
```

## 🛠️ Setup Instructions

### Prerequisites

Make sure you have the following installed:
- **Node.js** (v18 or higher)
- **pnpm** (v8 or higher)
- **Docker** (for Elasticsearch)

If you don't have pnpm installed:
```bash
npm install -g pnpm
```

### Installation

1. Clone the repository (or navigate to the project directory):
```bash
cd fullstack-typescript-app
```

2. Install dependencies for all workspaces:
```bash
pnpm install
```

### Environment Variables

Create a `.env` file in the `backend` directory:
```bash
cd backend
cp .env.example .env
```

Edit the `.env` file with your configuration:
```env
PORT=4000
NODE_ENV=development

# Elasticsearch
ELASTICSEARCH_NODE=http://localhost:9200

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
```

### Start Elasticsearch (Optional but Recommended)

```bash
# Start Elasticsearch and Kibana
docker-compose up -d

# Verify it's running
curl http://localhost:9200

# Access Kibana (optional)
open http://localhost:5601
```

## 🚀 Running the Application

### Development Mode

Run both frontend and backend concurrently:
```bash
pnpm dev
```

This will start:
- Backend API on `http://localhost:4000`
- Frontend dev server on `http://localhost:3000`

### Run Backend Only
```bash
cd backend
pnpm dev
```

### Run Frontend Only
```bash
cd frontend
pnpm dev
```

## 🏗️ Building for Production

### Build Both Projects
```bash
pnpm build
```

### Build Backend Only
```bash
cd backend
pnpm build
```

### Build Frontend Only
```bash
cd frontend
pnpm build
```

### Start Production Server (Backend)
```bash
cd backend
pnpm start
```

## 🧹 Code Quality

### Linting

Lint all projects:
```bash
pnpm lint
```

Lint and fix issues:
```bash
cd backend && pnpm lint:fix
cd frontend && pnpm lint:fix
```

### Formatting

Format all files:
```bash
pnpm format
```

## 📡 API Endpoints

### Base URL
```
http://localhost:4000
```

### Available Endpoints

- `GET /` - Welcome message
- `GET /health` - Health check
- `GET /api` - API status
- `GET /api/items` - Get all items
- `POST /api/items` - Create a new item

#### EmailService Endpoints (Primary API)
- `GET /api/emails/status` - Get service and account status
- `GET /api/emails/accounts` - Get all configured accounts
- `GET /api/emails/last30days` - Fetch last 30 days from all accounts
- `GET /api/emails/last30days/:accountId` - Fetch last 30 days from specific account
- `GET /api/emails/all?limit=50` - Get all emails sorted by date
- `POST /api/emails/search` - Search emails across all accounts
- `POST /api/emails/search/:accountId` - Search in specific account

#### Elasticsearch Search Endpoints
- `GET /api/search/status` - Elasticsearch connection status
- `POST /api/search` - Full-text search with filters
- `GET /api/search/folder/:folder` - Search by folder
- `GET /api/search/account/:accountId` - Search by account
- `GET /api/search/account/:accountId/folder/:folder` - Search by account and folder
- `GET /api/search/statistics` - Get email statistics

#### Simple Email Endpoints (Unified Interface)
- `GET /emails?query=search&account=id&folder=INBOX` - Universal search with query params
- `GET /emails/folder/:folder` - Get emails from specific folder
- `GET /emails/account/:id` - Get emails from specific account
- `GET /emails/recent?limit=20` - Get most recent emails
- `GET /emails/unread` - Get unread emails
- `GET /emails/stats` - Get email statistics

#### AI Classification Endpoints
- `GET /api/classify/status` - Get AI service status
- `GET /api/classify/categories` - Get classification categories
- `POST /api/classify/text` - Classify text (testing)
- `POST /api/classify/email/:accountId/:uid` - Classify specific email
- `POST /api/classify/batch/:accountId` - Batch classify emails

#### Notification Endpoints
- `GET /api/notifications/status` - Get notification service status
- `POST /api/notifications/test` - Send test notification
- `GET /api/notifications/stats` - Get notification statistics

#### RAG Reply Suggestions (NEW!)
- `POST /api/rag/suggest-reply` - Get AI-suggested reply with context
- `POST /api/rag/search` - Search knowledge base
- `GET /api/rag/status` - Get RAG service status
- `POST /api/rag/load-knowledge` - Load product knowledge base

#### Email/IMAP Endpoints (Legacy)
- `GET /api/email/accounts` - Get all configured IMAP accounts
- `GET /api/email/status` - Get connection status of all accounts
- `GET /api/email/messages/:accountId` - Fetch messages from specific account

### Example API Request

```bash
# Health check
curl http://localhost:4000/health

# Get items
curl http://localhost:4000/api/items

# Create item
curl -X POST http://localhost:4000/api/items \
  -H "Content-Type: application/json" \
  -d '{"name":"New Item","description":"Item description"}'

# EmailService endpoints
curl http://localhost:4000/api/emails/status
curl http://localhost:4000/api/emails/last30days
curl http://localhost:4000/api/emails/all?limit=20

# Search emails (EmailService)
curl -X POST http://localhost:4000/api/emails/search \
  -H "Content-Type: application/json" \
  -d '{"from":"boss@company.com","unseen":true}'

# Search with Elasticsearch (full-text)
curl -X POST http://localhost:4000/api/search \
  -H "Content-Type: application/json" \
  -d '{"query":"meeting agenda","accountId":"account1"}'

# Simple email search (NEW - recommended)
curl "http://localhost:4000/emails?query=meeting&account=account1"
curl "http://localhost:4000/emails/folder/INBOX"
curl "http://localhost:4000/emails/account/account1"
curl "http://localhost:4000/emails/recent?limit=10"
curl "http://localhost:4000/emails/unread"

# AI Classification
curl "http://localhost:4000/api/classify/status"
curl "http://localhost:4000/emails?category=Interested"
curl -X POST "http://localhost:4000/api/classify/batch/account1?limit=20"

# Notifications (NEW!)
curl "http://localhost:4000/api/notifications/status"
curl -X POST "http://localhost:4000/api/notifications/test"
```

**📧 EmailService Features:**
- ✅ **Multiple Accounts** - Gmail, Outlook, and more
- ✅ **Last 30 Days Auto-Fetch** - Automatically fetches recent emails
- ✅ **Real-Time Monitoring** - IDLE mode for instant notifications
- ✅ **EventEmitter** - React to new emails programmatically
- ✅ **Advanced Search** - Search by date, sender, subject, flags
- ✅ **Auto-Reconnection** - Handles disconnects gracefully

**🔍 Elasticsearch Search:**
- ✅ **Full-Text Search** - Search across all email content
- ✅ **Filter by Account** - Search specific accounts
- ✅ **Filter by Folder** - Search INBOX, Sent, etc.
- ✅ **Auto-Indexing** - New emails indexed automatically
- ✅ **Statistics** - Email analytics and aggregations
- ✅ **Docker Setup** - Easy one-command deployment

**🤖 AI Classification (NEW!):**
- ✅ **Auto-Classify** - New emails classified in real-time
- ✅ **Smart Categories** - Interested, Meeting, Spam, OOO, etc.
- ✅ **OpenAI or Gemini** - Choose your AI provider
- ✅ **Searchable** - Filter emails by classification
- ✅ **High Accuracy** - Powered by GPT-3.5/GPT-4/Gemini
- ✅ **Cost-Effective** - Pennies per email

See `ELASTICSEARCH_GUIDE.md` for Elasticsearch setup.  
See `backend/EMAIL_SERVICE_GUIDE.md` for EmailService documentation.

## 🎨 Frontend Features

- Modern React with TypeScript
- Vite for fast development and optimized builds
- Hot Module Replacement (HMR)
- API proxy configuration for development
- Responsive design with CSS Grid and Flexbox
- Error handling and loading states

## 🔧 Development Tips

1. **API Proxy**: The frontend is configured to proxy `/api` requests to the backend during development. No CORS issues!

2. **Hot Reload**: Both frontend and backend support hot reloading. Changes are reflected automatically.

3. **Type Safety**: TypeScript is configured with strict mode for maximum type safety.

4. **Workspace Management**: This is a pnpm workspace. Dependencies are shared and hoisted when possible.

5. **Elasticsearch**: Optional but recommended for advanced email search capabilities.

## 📦 Adding Dependencies

### Backend Dependencies
```bash
cd backend
pnpm add <package-name>
pnpm add -D <dev-package-name>
```

### Frontend Dependencies
```bash
cd frontend
pnpm add <package-name>
pnpm add -D <dev-package-name>
```

## 📚 Documentation

### ⚡ Start Here
- **Full System Start** - `FULL_SYSTEM_START.md` 🚀 (Start everything + test flow!)
- **Quick Setup** - `QUICK_SETUP.md` ⚡ (5-minute setup!)
- **Quick RAG Setup** - `QUICK_RAG_START.md` 🔮 (5-minute RAG setup!)
- **Complete System** - `COMPLETE_SYSTEM_SUMMARY.md` 🎊 (EVERYTHING DONE!)

### 📖 Backend Guides
- **Simple Email API** - `EMAILS_API_GUIDE.md` ⭐
- **AI Classification** - `AI_CLASSIFICATION_GUIDE.md` 🤖
- **Slack & Webhooks** - `SLACK_WEBHOOK_GUIDE.md` 🔔
- **RAG Reply Suggestions** - `RAG_REPLY_GUIDE.md` 🔮 (NEW!)
- **Elasticsearch Setup** - `ELASTICSEARCH_GUIDE.md`
- **EmailService Guide** - `backend/EMAIL_SERVICE_GUIDE.md`
- **IMAP Setup** - `backend/IMAP_GUIDE.md`

### 🎨 Frontend Guides
- **Frontend Setup** - `FRONTEND_SETUP_GUIDE.md` 🎨
- **Frontend Complete** - `FRONTEND_COMPLETE_SUMMARY.md` ✨
- **Frontend Pages** - `FRONTEND_PAGES_GUIDE.md` 📄 (NEW!)

### 📝 Technical
- **Implementation Summary** - `IMPLEMENTATION_SUMMARY.md`
- **Backend README** - `backend/README.md`
- **Frontend README** - `frontend/README.md`

## 🤝 Contributing

1. Follow the existing code style
2. Run linting before committing: `pnpm lint`
3. Format code with Prettier: `pnpm format`
4. Write meaningful commit messages

## 📝 License

ISC

## 🎯 Next Steps

Here are some ideas to extend this application:

- [x] Add multiple IMAP accounts
- [x] Implement real-time email notifications
- [x] Add Elasticsearch for full-text search
- [ ] Add a database (PostgreSQL, MongoDB, etc.)
- [ ] Implement authentication (JWT, OAuth)
- [ ] Add state management (Redux, Zustand, Context API)
- [ ] Set up testing (Jest, Vitest, React Testing Library)
- [ ] Add Docker configuration for backend
- [ ] Implement CI/CD pipeline
- [ ] Add API documentation (Swagger/OpenAPI)
- [ ] Set up logging (Winston, Pino)
- [ ] Add request validation (Zod, Joi)
- [ ] Implement rate limiting
- [ ] Build email dashboard UI
- [ ] Add email compose/send functionality

## 🐛 Troubleshooting

### Port already in use
If you get a port conflict error:
```bash
# Change the port in backend/.env
PORT=4001

# Or kill the process using the port (Windows)
netstat -ano | findstr :4000
taskkill /PID <PID> /F
```

### Dependencies not installing
```bash
# Clear pnpm cache
pnpm store prune

# Remove node_modules and reinstall
rm -rf node_modules backend/node_modules frontend/node_modules
pnpm install
```

### TypeScript errors
```bash
# Rebuild TypeScript projects
pnpm build
```

### Elasticsearch not connecting
```bash
# Make sure Docker is running
docker ps

# Start Elasticsearch
docker-compose up -d elasticsearch

# Check logs
docker logs elasticsearch

# Verify connection
curl http://localhost:9200
```

### IMAP not connecting
1. Check credentials in `.env`
2. For Gmail, use App Password (not regular password)
3. Enable IMAP in email provider settings
4. Check firewall/network settings

---

Built with ❤️ using TypeScript, React, Vite, Express, Node.js, and Elasticsearch
