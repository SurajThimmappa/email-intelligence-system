# 🎯 Final Installation & Usage Guide

Everything you need to get your production-ready AI Email Management System running.

## ⚡ Quick Install (5 Minutes)

### 1. Prerequisites Check

```bash
# Check Node.js (need 18+)
node --version

# Check Docker
docker --version

# Check pnpm (install if needed)
npm install -g pnpm
```

### 2. Clone & Setup

```bash
# Clone repository
git clone <your-repo-url>
cd email-management-system

# Install root dependencies
pnpm install
```

### 3. Start Docker Services

```bash
# Start Elasticsearch, ChromaDB, Kibana
docker-compose up -d

# Verify services
docker-compose ps

# You should see:
# ✓ elasticsearch (port 9200)
# ✓ chromadb (port 8000)
# ✓ kibana (port 5601)
```

### 4. Configure Backend

```bash
cd backend
cp .env.example .env
nano .env  # or use your preferred editor
```

**Minimal Configuration:**

```env
# Required
PORT=4000
NODE_ENV=development
OPENAI_API_KEY=sk-your-key-here

# IMAP Account (Gmail example)
IMAP_ACCOUNT1_NAME=Gmail Primary
IMAP_ACCOUNT1_HOST=imap.gmail.com
IMAP_ACCOUNT1_PORT=993
IMAP_ACCOUNT1_USER=your-email@gmail.com
IMAP_ACCOUNT1_PASSWORD=your-app-password
IMAP_ACCOUNT1_SECURE=true
IMAP_ACCOUNT1_ENABLED=true

# Services
ELASTICSEARCH_NODE=http://localhost:9200
CHROMA_URL=http://localhost:8000
```

### 5. Start Backend

```bash
# Still in backend/
pnpm install
pnpm dev

# Wait for:
# ✓ Server is running on http://localhost:4000
# ✓ All services initialized successfully
```

### 6. Start Frontend

```bash
# New terminal
cd frontend
pnpm install
pnpm dev

# Open browser: http://localhost:3000
```

## ✅ Verify Installation

### Check All Services

```bash
# Backend API
curl http://localhost:4000/health
# Should return: {"status":"healthy"}

# Email Service
curl http://localhost:4000/api/emails/status
# Should show connected accounts

# Elasticsearch
curl http://localhost:9200
# Should return cluster info

# ChromaDB
curl http://localhost:8000/api/v1/heartbeat
# Should return heartbeat

# Frontend
# Open http://localhost:3000 in browser
```

## 🧪 Test the System

### 1. Import Postman Collection

1. Open Postman
2. Import `POSTMAN_COLLECTION.json`
3. Set variable `baseUrl` = `http://localhost:4000`

### 2. Run Test Flow

```bash
# 1. Check health
GET http://localhost:4000/health

# 2. Get email status
GET http://localhost:4000/api/emails/status

# 3. Search emails
POST http://localhost:4000/api/search
Body: {"query": "meeting", "limit": 10}

# 4. Classify email
POST http://localhost:4000/api/classify/text
Body: {
  "subject": "Interested in your product",
  "body": "I'd like to schedule a demo"
}

# 5. Generate AI reply
POST http://localhost:4000/api/rag/suggest-reply
Body: {
  "subject": "Demo request",
  "body": "When can we schedule a demo?",
  "from": "prospect@example.com"
}
```

## 📧 Setup Email Accounts

### Gmail Setup

1. **Enable IMAP**:
   - Gmail Settings → See all settings → Forwarding and POP/IMAP
   - Enable IMAP

2. **Create App Password**:
   - Google Account → Security → 2-Step Verification
   - App passwords → Generate password
   - Use this password in `.env`

3. **Add to .env**:
   ```env
   IMAP_ACCOUNT1_HOST=imap.gmail.com
   IMAP_ACCOUNT1_PORT=993
   IMAP_ACCOUNT1_USER=your-email@gmail.com
   IMAP_ACCOUNT1_PASSWORD=your-16-char-app-password
   ```

### Outlook Setup

1. **Enable IMAP**:
   - Outlook Settings → Mail → Sync email
   - Enable IMAP

2. **Add to .env**:
   ```env
   IMAP_ACCOUNT2_HOST=outlook.office365.com
   IMAP_ACCOUNT2_PORT=993
   IMAP_ACCOUNT2_USER=your-email@outlook.com
   IMAP_ACCOUNT2_PASSWORD=your-password
   ```

## 🤖 Setup AI Services

### OpenAI (Recommended)

1. **Get API Key**:
   - Visit https://platform.openai.com/api-keys
   - Create new secret key

2. **Add to .env**:
   ```env
   OPENAI_API_KEY=sk-your-key-here
   OPENAI_MODEL=gpt-3.5-turbo
   ```

### Google Gemini (Alternative)

1. **Get API Key**:
   - Visit https://makersuite.google.com/app/apikey
   - Create API key

2. **Add to .env**:
   ```env
   GEMINI_API_KEY=your-gemini-key
   GEMINI_MODEL=gemini-pro
   ```

## 🔔 Setup Notifications (Optional)

### Slack Setup

1. **Create Slack App**:
   - Visit https://api.slack.com/apps
   - Create New App → From scratch

2. **Add Bot Token Scopes**:
   - OAuth & Permissions → Scopes
   - Add: `chat:write`, `chat:write.public`

3. **Install to Workspace**:
   - Install App → Copy Bot User OAuth Token

4. **Get Channel ID**:
   - Right-click channel → View channel details → Copy ID

5. **Add to .env**:
   ```env
   SLACK_BOT_TOKEN=xoxb-your-token
   SLACK_CHANNEL_ID=C01234567
   ```

### Webhook Setup

1. **Use webhook.site** (for testing):
   - Visit https://webhook.site
   - Copy your unique URL

2. **Add to .env**:
   ```env
   WEBHOOK_URL=https://webhook.site/your-unique-url
   ```

## 📁 Project Commands

### Development

```bash
# Root (installs all)
pnpm install

# Backend
cd backend
pnpm dev          # Start with ts-node-dev
pnpm dev:nodemon  # Start with nodemon
pnpm build        # Build TypeScript
pnpm start        # Start production build
pnpm lint         # Run ESLint
pnpm format       # Format with Prettier

# Frontend
cd frontend
pnpm dev          # Start Vite dev server
pnpm build        # Build for production
pnpm preview      # Preview production build
pnpm lint         # Run ESLint
pnpm format       # Format with Prettier
```

### Docker

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Restart service
docker-compose restart elasticsearch

# Clean everything (WARNING: deletes data!)
docker-compose down -v
```

### Logs

```bash
# Backend logs (development)
# Shown in console

# Backend logs (production)
tail -f backend/logs/application-*.log
tail -f backend/logs/error-*.log

# Docker logs
docker-compose logs -f elasticsearch
docker-compose logs -f chromadb
```

## 🐛 Troubleshooting

### Backend won't start

```bash
# Check port
netstat -ano | findstr :4000  # Windows
lsof -i :4000                  # Mac/Linux

# Check .env file
cat backend/.env

# Check logs
cd backend && pnpm dev
```

### Elasticsearch not connecting

```bash
# Check if running
docker ps | grep elasticsearch

# Check logs
docker logs elasticsearch

# Restart
docker restart elasticsearch

# Test connection
curl http://localhost:9200
```

### ChromaDB not connecting

```bash
# Check if running
docker ps | grep chromadb

# Restart
docker restart chromadb

# Test connection
curl http://localhost:8000/api/v1/heartbeat
```

### Frontend not loading

```bash
# Check if backend is running
curl http://localhost:4000/health

# Clear cache
cd frontend
rm -rf node_modules dist
pnpm install
pnpm dev
```

### Email not connecting

```bash
# Check credentials in .env
# Make sure using App Password for Gmail
# Check IMAP is enabled in email provider

# Test connection
curl http://localhost:4000/api/emails/status
```

## 📊 Monitoring

### Health Checks

```bash
# Backend
curl http://localhost:4000/health

# Elasticsearch
curl http://localhost:9200/_cluster/health

# ChromaDB
curl http://localhost:8000/api/v1/heartbeat
```

### Check Logs

```bash
# Real-time backend logs
tail -f backend/logs/application-*.log

# Real-time errors
tail -f backend/logs/error-*.log

# Docker logs
docker-compose logs -f
```

### Statistics

```bash
# Email statistics
curl http://localhost:4000/api/search/statistics

# Notification stats
curl http://localhost:4000/api/notifications/stats

# Service status
curl http://localhost:4000/api/emails/status
curl http://localhost:4000/api/classify/status
curl http://localhost:4000/api/rag/status
```

## 🚀 Production Deployment

See `DEPLOYMENT.md` for complete production deployment guide.

**Quick Production Steps:**

1. **Set Environment**:
   ```bash
   NODE_ENV=production
   LOG_LEVEL=info
   ```

2. **Build Frontend**:
   ```bash
   cd frontend
   pnpm build
   ```

3. **Use PM2**:
   ```bash
   cd backend
   pm2 start ecosystem.config.js
   pm2 save
   ```

4. **Setup Nginx**:
   - See `DEPLOYMENT.md` for configuration

5. **Setup SSL**:
   ```bash
   sudo certbot --nginx -d yourdomain.com
   ```

## 📚 Documentation

| Guide | Purpose |
|-------|---------|
| `README_GITHUB.md` | GitHub submission README |
| `DEPLOYMENT.md` | Production deployment |
| `FULL_SYSTEM_START.md` | Complete startup & testing |
| `RAG_REPLY_GUIDE.md` | RAG implementation |
| `AI_CLASSIFICATION_GUIDE.md` | AI classification |
| `ELASTICSEARCH_GUIDE.md` | Search setup |
| `SLACK_WEBHOOK_GUIDE.md` | Notifications |
| `FEATURES_SUMMARY.md` | All features |
| `PROJECT_STRUCTURE.md` | Folder structure |

## 🎯 Common Use Cases

### Use Case 1: Sales Team Lead Management

```env
# Setup multiple sales email accounts
IMAP_ACCOUNT1_NAME=Sales Primary
IMAP_ACCOUNT2_NAME=Sales Secondary
IMAP_ACCOUNT3_NAME=Demo Requests

# Enable Slack notifications
SLACK_BOT_TOKEN=xoxb-...
SLACK_CHANNEL_ID=C-sales-leads
```

**Result**: All interested leads auto-notified to Slack!

### Use Case 2: Support Ticket Management

```env
# Setup support email accounts
IMAP_ACCOUNT1_NAME=Support Main
IMAP_ACCOUNT2_NAME=Support Priority

# Enable search for fast ticket lookup
ELASTICSEARCH_NODE=http://localhost:9200
```

**Result**: Fast search across all support emails!

### Use Case 3: Personal Email Management

```env
# Setup personal accounts
IMAP_ACCOUNT1_NAME=Personal Gmail
IMAP_ACCOUNT2_NAME=Work Outlook

# Enable AI classification for inbox zero
OPENAI_API_KEY=sk-...
```

**Result**: AI-organized inbox automatically!

## 🎊 Success!

You're now running a **production-ready AI Email Management System**!

### Next Steps:

1. ✅ **Customize**: Add your product knowledge to `backend/src/data/productKnowledge.ts`
2. ✅ **Monitor**: Check logs regularly
3. ✅ **Backup**: Set up automated backups
4. ✅ **Scale**: Add more email accounts as needed
5. ✅ **Deploy**: Follow `DEPLOYMENT.md` for production

### Need Help?

- 📚 Check documentation guides
- 🐛 See troubleshooting section above
- 💬 Open GitHub issue
- 📧 Email support

---

**Enjoy your AI-powered email management! 🚀📧🤖**

