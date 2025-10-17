# Backend Setup Guide

## ✅ Completed Setup

Your backend has been configured with the following:

### 📦 Installed Packages

#### Dependencies
- ✅ **express** - Web framework
- ✅ **cors** - Cross-origin resource sharing
- ✅ **dotenv** - Environment variables
- ✅ **imapflow** - IMAP email client
- ✅ **@elastic/elasticsearch** - Elasticsearch client

#### Dev Dependencies
- ✅ **nodemon** - Auto-restart on file changes
- ✅ **ts-node-dev** - TypeScript hot reload
- ✅ **ts-node** - TypeScript execution
- ✅ **typescript** - TypeScript compiler
- ✅ **@typescript-eslint/*** - ESLint TypeScript support

### 📁 Project Structure

```
backend/
├── src/
│   ├── index.ts                    # Main server (PORT 4000)
│   ├── config/
│   │   ├── elasticsearch.ts        # Elasticsearch client config
│   │   └── imap.ts                 # IMAP client config
│   └── routes/
│       ├── health.ts               # Health check route ✅
│       ├── api.ts                  # General API routes
│       ├── elasticsearch.ts        # Elasticsearch routes
│       └── email.ts                # Email/IMAP routes
├── package.json
├── tsconfig.json
├── .eslintrc.json
├── nodemon.json
└── .env.example
```

## 🚀 Running the Server

### Option 1: Using ts-node-dev (Recommended)
```bash
cd backend
pnpm dev
```

### Option 2: Using nodemon
```bash
cd backend
pnpm dev:nodemon
```

### Production Build
```bash
cd backend
pnpm build
pnpm start
```

## 🔧 Environment Configuration

Create a `.env` file in the backend directory:

```bash
cp .env.example .env
```

Then edit `.env` with your settings:

```env
# Server
PORT=4000
NODE_ENV=development

# Elasticsearch
ELASTICSEARCH_NODE=http://localhost:9200
ELASTICSEARCH_USERNAME=elastic
ELASTICSEARCH_PASSWORD=changeme

# IMAP (Gmail example)
IMAP_HOST=imap.gmail.com
IMAP_PORT=993
IMAP_USER=your-email@gmail.com
IMAP_PASSWORD=your-app-password
IMAP_SECURE=true
```

## 📡 Available Routes

### Health Check ✅
```bash
GET http://localhost:4000/health
```

Response:
```json
{
  "status": "ok",
  "message": "Server is running",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "uptime": 123.456,
  "environment": "development"
}
```

### API Routes
```bash
GET  http://localhost:4000/api
GET  http://localhost:4000/api/items
POST http://localhost:4000/api/items
```

### Elasticsearch Routes (Optional - requires Elasticsearch running)
```bash
GET  http://localhost:4000/api/elasticsearch/test
POST http://localhost:4000/api/elasticsearch/search
POST http://localhost:4000/api/elasticsearch/index
```

### Email/IMAP Routes (Optional - requires IMAP credentials)
```bash
GET http://localhost:4000/api/email/test
GET http://localhost:4000/api/email/recent?limit=10
```

## 🔌 Optional Services Setup

### Setting up Elasticsearch (Optional)

1. **Install Elasticsearch** (choose one method):

   **Using Docker:**
   ```bash
   docker run -d \
     --name elasticsearch \
     -p 9200:9200 \
     -e "discovery.type=single-node" \
     -e "xpack.security.enabled=false" \
     docker.elastic.co/elasticsearch/elasticsearch:8.11.0
   ```

   **Or download from:** https://www.elastic.co/downloads/elasticsearch

2. **Update `.env` with Elasticsearch settings**

3. **Test connection:**
   ```bash
   curl http://localhost:4000/api/elasticsearch/test
   ```

### Setting up IMAP Email Access (Optional)

For Gmail:

1. **Enable 2-Factor Authentication** on your Google account

2. **Generate App Password:**
   - Go to: https://myaccount.google.com/apppasswords
   - Create a new app password
   - Copy the 16-character password

3. **Update `.env`:**
   ```env
   IMAP_HOST=imap.gmail.com
   IMAP_PORT=993
   IMAP_USER=your-email@gmail.com
   IMAP_PASSWORD=your-16-char-app-password
   IMAP_SECURE=true
   ```

4. **Test connection:**
   ```bash
   curl http://localhost:4000/api/email/test
   ```

## 🧪 Testing the Server

### 1. Health Check
```bash
curl http://localhost:4000/health
```

### 2. Get Items
```bash
curl http://localhost:4000/api/items
```

### 3. Create Item
```bash
curl -X POST http://localhost:4000/api/items \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Item","description":"This is a test"}'
```

## 🛠️ Development Commands

```bash
# Run with hot reload
pnpm dev

# Lint code
pnpm lint

# Fix linting issues
pnpm lint:fix

# Format code
pnpm format

# Build for production
pnpm build

# Run production build
pnpm start
```

## 📝 Adding New Routes

To integrate the new Elasticsearch and Email routes into your server, update `src/index.ts`:

```typescript
import elasticsearchRoutes from './routes/elasticsearch.js';
import emailRoutes from './routes/email.js';

// Add after existing routes
app.use('/api/elasticsearch', elasticsearchRoutes);
app.use('/api/email', emailRoutes);
```

## 🐛 Troubleshooting

### Server won't start on port 4000
```bash
# Windows
netstat -ano | findstr :4000
taskkill /PID <PID> /F

# Or change port in .env
PORT=4001
```

### Elasticsearch connection failed
- Make sure Elasticsearch is running: `curl http://localhost:9200`
- Check credentials in `.env`
- Disable security if in development (see Docker command above)

### IMAP connection failed
- Verify credentials
- For Gmail, use App Password (not regular password)
- Check firewall settings
- Ensure 2FA is enabled for Gmail

## 📚 Next Steps

1. ✅ Install dependencies: `pnpm install`
2. ✅ Copy `.env.example` to `.env`
3. ✅ Configure environment variables
4. ✅ Run the server: `pnpm dev`
5. ⬜ (Optional) Set up Elasticsearch
6. ⬜ (Optional) Configure IMAP email access
7. ⬜ Build your API endpoints
8. ⬜ Add database integration
9. ⬜ Implement authentication

Happy coding! 🚀

