# Elasticsearch Email Search Guide

Complete guide for setting up and using Elasticsearch to index and search emails.

## 🚀 Quick Start

### 1. Start Elasticsearch with Docker

```bash
# Start Elasticsearch and Kibana
docker-compose up -d

# Check if running
docker ps

# View logs
docker logs elasticsearch
docker logs kibana
```

### 2. Verify Elasticsearch is Running

```bash
# Check health
curl http://localhost:9200

# Check cluster health
curl http://localhost:9200/_cluster/health

# Access Kibana (optional)
open http://localhost:5601
```

### 3. Start the Backend

```bash
cd backend
pnpm dev
```

You should see:
```
🔍 Connecting to Elasticsearch...
✅ Elasticsearch connected: docker-cluster
   Status: yellow
   Nodes: 1
📝 Creating index: emails
✅ Index created: emails
✅ ElasticsearchService initialized

📧 Initializing Email Service...
... (emails being fetched)

🔍 Indexing emails to Elasticsearch...
✅ Indexed 127/127 emails
✅ Total emails indexed: 127
📊 Elasticsearch search is now available
```

## 📦 What's Included

### Docker Compose Setup

The `docker-compose.yml` includes:

1. **Elasticsearch 8.11.0**
   - Port: `9200` (HTTP API)
   - Port: `9300` (Node communication)
   - Security: Disabled for local development
   - Memory: 512MB heap size

2. **Kibana 8.11.0** (Optional UI)
   - Port: `5601`
   - Dashboard for exploring data
   - Dev Tools for testing queries

### ElasticsearchService Features

✅ **Auto-Connect** - Connects to localhost:9200 on startup  
✅ **Auto-Index Creation** - Creates `emails` index with proper mapping  
✅ **Email Indexing** - Indexes subject, sender, date, body, flags  
✅ **Full-Text Search** - Search across all email fields  
✅ **Filter by Account** - Search specific accounts  
✅ **Filter by Folder** - Search specific folders (INBOX, Sent, etc.)  
✅ **Date Range** - Search by date range  
✅ **Boolean Filters** - Unread, flagged, attachments  
✅ **Statistics** - Aggregations and analytics  
✅ **Auto-Indexing** - New emails automatically indexed  

## 📡 API Endpoints

All search endpoints are available at `/api/search/*`

### Check Status

```bash
GET /api/search/status
```

Response:
```json
{
  "status": "success",
  "connected": true,
  "totalIndexed": 211,
  "sessionIndexed": 211
}
```

### Search Emails

```bash
POST /api/search
Content-Type: application/json

{
  "query": "meeting",
  "accountId": "account1",
  "folder": "INBOX",
  "startDate": "2024-01-01",
  "endDate": "2024-01-31",
  "isRead": false,
  "limit": 20
}
```

Response:
```json
{
  "status": "success",
  "total": 15,
  "count": 15,
  "took": 12,
  "maxScore": 1.5,
  "results": [
    {
      "uid": 12345,
      "accountId": "account1",
      "accountName": "Gmail Primary",
      "folder": "INBOX",
      "subject": "Team Meeting Tomorrow",
      "sender": {
        "name": "John Doe",
        "address": "john@example.com"
      },
      "date": "2024-01-15T10:00:00.000Z",
      "isRead": false,
      "isFlagged": false
    }
  ]
}
```

### Search by Folder

```bash
GET /api/search/folder/INBOX?limit=50
```

### Search by Account

```bash
GET /api/search/account/account1?limit=50
```

### Search by Account and Folder

```bash
GET /api/search/account/account1/folder/INBOX?limit=50
```

### Get Statistics

```bash
GET /api/search/statistics
```

Response:
```json
{
  "status": "success",
  "statistics": {
    "by_account": {
      "buckets": [
        { "key": "Gmail Primary", "doc_count": 127 },
        { "key": "Outlook Work", "doc_count": 84 }
      ]
    },
    "by_folder": {
      "buckets": [
        { "key": "INBOX", "doc_count": 195 },
        { "key": "Sent", "doc_count": 16 }
      ]
    },
    "unread_count": { "doc_count": 45 },
    "flagged_count": { "doc_count": 12 }
  }
}
```

## 🔍 Search Examples

### 1. Full-Text Search

```bash
curl -X POST http://localhost:4000/api/search \
  -H "Content-Type: application/json" \
  -d '{
    "query": "meeting agenda"
  }'
```

### 2. Search Specific Account

```bash
curl -X POST http://localhost:4000/api/search \
  -H "Content-Type: application/json" \
  -d '{
    "accountId": "account1",
    "query": "invoice"
  }'
```

### 3. Search by Date Range

```bash
curl -X POST http://localhost:4000/api/search \
  -H "Content-Type: application/json" \
  -d '{
    "startDate": "2024-01-01",
    "endDate": "2024-01-31"
  }'
```

### 4. Find Unread Emails

```bash
curl -X POST http://localhost:4000/api/search \
  -H "Content-Type: application/json" \
  -d '{
    "isRead": false,
    "limit": 20
  }'
```

### 5. Search by Sender

```bash
curl -X POST http://localhost:4000/api/search \
  -H "Content-Type: application/json" \
  -d '{
    "from": "boss@company.com"
  }'
```

### 6. Search Flagged Emails

```bash
curl -X POST http://localhost:4000/api/search \
  -H "Content-Type: application/json" \
  -d '{
    "isFlagged": true
  }'
```

### 7. Complex Query

```bash
curl -X POST http://localhost:4000/api/search \
  -H "Content-Type: application/json" \
  -d '{
    "query": "project update",
    "accountId": "account1",
    "folder": "INBOX",
    "from": "team@company.com",
    "startDate": "2024-01-01",
    "isRead": false,
    "limit": 10
  }'
```

## 💻 Using in Code

### Search Emails

```typescript
import { elasticsearchService } from './services/elasticsearchService.js';

// Full-text search
const results = await elasticsearchService.search({
  query: 'meeting',
  accountId: 'account1',
  limit: 20
});

console.log(`Found ${results.total} emails in ${results.took}ms`);
results.hits.forEach(email => {
  console.log(`${email.subject} from ${email.sender.address}`);
});
```

### Search by Folder

```typescript
// Search INBOX
const inbox = await elasticsearchService.searchByFolder('INBOX');

// Search Sent folder
const sent = await elasticsearchService.searchByFolder('Sent');
```

### Search by Account

```typescript
const account1Emails = await elasticsearchService.searchByAccount('account1');
```

### Get Statistics

```typescript
const stats = await elasticsearchService.getStatistics();

console.log('Emails by account:', stats.by_account.buckets);
console.log('Unread count:', stats.unread_count.doc_count);
console.log('Flagged count:', stats.flagged_count.doc_count);
```

### Manual Indexing

```typescript
import { emailService } from './services/emailService.js';
import { elasticsearchService } from './services/elasticsearchService.js';

// Index a single email
const emails = await emailService.fetchLast30Days('account1');
await elasticsearchService.indexEmail(emails[0]);

// Bulk index
await elasticsearchService.indexEmails(emails);
```

## 🎯 Automatic Indexing

The system automatically indexes emails in these scenarios:

### 1. On Startup
When the server starts, all fetched emails (last 30 days) are automatically indexed:

```
📥 Fetched 127 email(s) from Gmail Primary
🔍 Indexing emails to Elasticsearch...
✅ Indexed 127/127 emails
```

### 2. New Emails in Real-Time
When new emails arrive via IDLE mode, they're automatically indexed:

```
📧 NEW EMAIL RECEIVED
   Account: Gmail Primary
   From: John Doe (john@example.com)
   Subject: Test Email
   🔍 Email indexed to Elasticsearch
```

## 🗂️ Index Structure

### Index Name
`emails`

### Mapping

```json
{
  "properties": {
    "uid": { "type": "long" },
    "accountId": { "type": "keyword" },
    "accountName": { "type": "keyword" },
    "folder": { "type": "keyword" },
    "messageId": { "type": "keyword" },
    "subject": { 
      "type": "text",
      "analyzer": "email_analyzer",
      "fields": { "keyword": { "type": "keyword" } }
    },
    "sender": {
      "properties": {
        "name": { "type": "text" },
        "address": { "type": "keyword" }
      }
    },
    "recipients": {
      "type": "nested",
      "properties": {
        "name": { "type": "text" },
        "address": { "type": "keyword" }
      }
    },
    "date": { "type": "date" },
    "body": { "type": "text" },
    "flags": { "type": "keyword" },
    "isRead": { "type": "boolean" },
    "isFlagged": { "type": "boolean" },
    "hasAttachments": { "type": "boolean" }
  }
}
```

## 🔧 Docker Commands

### Start Services

```bash
# Start in background
docker-compose up -d

# Start with logs
docker-compose up

# Start only Elasticsearch (without Kibana)
docker-compose up -d elasticsearch
```

### Stop Services

```bash
# Stop all
docker-compose down

# Stop and remove volumes (deletes data!)
docker-compose down -v
```

### View Logs

```bash
# All services
docker-compose logs -f

# Elasticsearch only
docker-compose logs -f elasticsearch

# Kibana only
docker-compose logs -f kibana
```

### Restart Services

```bash
docker-compose restart
```

## 🌐 Kibana (Optional)

Kibana provides a web UI for Elasticsearch.

### Access Kibana

1. Start Kibana: `docker-compose up -d kibana`
2. Open browser: `http://localhost:5601`
3. Go to **Dev Tools** → **Console**

### Example Queries in Kibana

```
# View all emails
GET emails/_search
{
  "query": { "match_all": {} }
}

# Search by subject
GET emails/_search
{
  "query": {
    "match": { "subject": "meeting" }
  }
}

# Get statistics
GET emails/_search
{
  "size": 0,
  "aggs": {
    "by_account": {
      "terms": { "field": "accountName" }
    }
  }
}
```

## 🐛 Troubleshooting

### Elasticsearch Won't Start

```bash
# Check logs
docker logs elasticsearch

# Common issues:
# 1. Port 9200 already in use
netstat -an | findstr :9200

# 2. Not enough memory
# Increase Docker memory limit to at least 2GB
```

### Connection Refused

```bash
# Check if container is running
docker ps | findstr elasticsearch

# Check if port is accessible
curl http://localhost:9200

# Restart container
docker-compose restart elasticsearch
```

### Index Not Created

```bash
# Check index
curl http://localhost:9200/_cat/indices?v

# Manually create index (if needed)
curl -X PUT http://localhost:9200/emails
```

### Backend Can't Connect

1. Check `.env` file:
   ```env
   ELASTICSEARCH_NODE=http://localhost:9200
   ```

2. Check if Elasticsearch is running:
   ```bash
   docker ps
   curl http://localhost:9200
   ```

3. Check backend logs for error messages

## 📊 Performance Tips

1. **Bulk Indexing** - Use `indexEmails()` for multiple emails
2. **Limit Results** - Use `limit` parameter to reduce response size
3. **Specific Queries** - Use filters (accountId, folder) to narrow search
4. **Index Refresh** - Data is searchable within 1 second by default

## 🔒 Production Considerations

For production deployments:

1. **Enable Security** - Configure authentication
2. **Use HTTPS** - Enable SSL/TLS
3. **Increase Resources** - More memory and CPU
4. **Set up Cluster** - Multiple nodes for redundancy
5. **Configure Backups** - Snapshot and restore
6. **Monitor Performance** - Use Kibana monitoring

## 📝 Summary

✅ **Easy Setup** - Docker Compose for one-command deployment  
✅ **Auto-Indexing** - Emails indexed automatically  
✅ **Full-Text Search** - Search across all email content  
✅ **Flexible Filters** - Account, folder, date, flags  
✅ **RESTful API** - Easy integration  
✅ **Real-Time** - New emails indexed instantly  
✅ **Statistics** - Analytics and aggregations  
✅ **Kibana UI** - Optional web interface  

Start searching your emails with Elasticsearch! 🔍📧

