# Quick Start Commands 🚀

Copy and paste these commands to start the entire system.

## Prerequisites

```bash
# Install Node.js 18+ from nodejs.org
# Install Docker Desktop from docker.com
# Install pnpm
npm install -g pnpm
```

## 🐳 Step 1: Start Docker Services

```bash
# Start Elasticsearch, ChromaDB, and Kibana
docker-compose up -d

# Verify all services are running
docker-compose ps

# Expected: 3 containers running (elasticsearch, chromadb, kibana)
```

## 🔧 Step 2: Start Backend (Terminal 1)

### Windows PowerShell:
```powershell
cd backend
pnpm install
pnpm dev
```

### macOS/Linux:
```bash
cd backend
pnpm install
pnpm dev
```

**Wait for this output:**
```
✅ RAG Service initialized (16 documents in knowledge base)
✅ NotificationService ready
✅ AIService initialized
✅ ElasticsearchService initialized
✅ Email Service Ready!
   2 account(s) connected
```

## 🎨 Step 3: Start Frontend (Terminal 2)

### Windows PowerShell:
```powershell
cd frontend
pnpm install
pnpm dev
```

### macOS/Linux:
```bash
cd frontend
pnpm install
pnpm dev
```

**Wait for this output:**
```
  VITE v5.0.0  ready in 1234 ms

  ➜  Local:   http://localhost:3000/
```

## ✅ Step 4: Verify Everything

Open these URLs in your browser:

```
Backend:       http://localhost:4000
Frontend:      http://localhost:3000
Elasticsearch: http://localhost:9200
Kibana:        http://localhost:5601
ChromaDB:      http://localhost:8000/api/v1/heartbeat
```

## 🧪 Quick Test

### Test Backend:
```bash
curl http://localhost:4000/health
```

### Test Email Service:
```bash
curl http://localhost:4000/api/emails/status
```

### Test RAG Service:
```bash
curl http://localhost:4000/api/rag/status
```

### Test Frontend:
Open browser: http://localhost:3000

## 📦 One-Line Commands

### Start Everything:
```bash
# Terminal 1: Docker
docker-compose up -d

# Terminal 2: Backend
cd backend && pnpm install && pnpm dev

# Terminal 3: Frontend
cd frontend && pnpm install && pnpm dev
```

### Stop Everything:
```bash
# Stop backend (Ctrl+C in backend terminal)
# Stop frontend (Ctrl+C in frontend terminal)

# Stop Docker
docker-compose down
```

## 🐛 Troubleshooting

### pnpm not found?
```bash
npm install -g pnpm
```

### Port already in use?
```bash
# Windows - Kill process on port 4000
netstat -ano | findstr :4000
taskkill /PID <PID> /F

# macOS/Linux
lsof -ti:4000 | xargs kill -9
```

### Docker not running?
- Start Docker Desktop
- Wait for it to fully start
- Run `docker-compose up -d` again

### Backend fails to start?
- Check `.env` file exists in `backend/`
- Add required API keys (OPENAI_API_KEY or GEMINI_API_KEY)
- Check IMAP account configurations

## 📊 Service URLs Summary

| Service | URL | Port |
|---------|-----|------|
| Backend API | http://localhost:4000 | 4000 |
| Frontend | http://localhost:3000 | 3000 |
| Elasticsearch | http://localhost:9200 | 9200 |
| Kibana | http://localhost:5601 | 5601 |
| ChromaDB | http://localhost:8000 | 8000 |

## 🎉 You're Ready!

All services are running. Now proceed to `FULL_SYSTEM_START.md` for the complete testing guide!

