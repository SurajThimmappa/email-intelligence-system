# Complete System Startup Guide 🚀

One command to rule them all! Start everything and test the full flow.

## 🎯 Quick Start (All Services)

### Step 1: Start Docker Services (Elasticsearch, Kibana, ChromaDB)

```bash
# Start all Docker services
docker-compose up -d

# Verify services are running
docker-compose ps

# Check logs
docker-compose logs -f
```

**Expected Output:**
```
✔ Container elasticsearch  Started
✔ Container chromadb       Started
✔ Container kibana         Started
```

### Step 2: Start Backend (Port 4000)

Open a new terminal:

```bash
cd backend
npm install -g pnpm  # If pnpm not installed
pnpm install
pnpm dev
```

**Expected Output:**
```
🚀 Server is running on http://localhost:4000
Environment: development

🔮 Initializing RAG Service...
✅ ChromaDB collection: email_knowledge_base
✅ Using OpenAI for embeddings and generation
📚 Loading product knowledge base...
✅ Loaded 16 documents into knowledge base
✅ RAG Service initialized

🔔 Initializing Notification Service...
✅ Slack client initialized
✅ NotificationService ready

🤖 Initializing AI Service...
✅ Using OpenAI (gpt-3.5-turbo) for classification
✅ AIService initialized

🔍 Connecting to Elasticsearch...
✅ Elasticsearch connected: docker-cluster
   Status: yellow
   Nodes: 1
✅ ElasticsearchService initialized

📧 Initializing Email Service...
✅ [Gmail Primary] Connected
📥 Fetched 127 email(s) from Gmail Primary
🔄 IDLE mode started: Gmail Primary
✅ [Outlook Work] Connected  
📥 Fetched 84 email(s) from Outlook Work
🔄 IDLE mode started: Outlook Work

✨ Email Service Ready!
   2 account(s) connected and monitoring for new emails

🔍 Indexing emails to Elasticsearch...
✅ Total emails indexed: 211
📊 Elasticsearch search is now available
```

### Step 3: Start Frontend (Port 3000)

Open another new terminal:

```bash
cd frontend
pnpm install
pnpm dev
```

**Expected Output:**
```
  VITE v5.0.0  ready in 1234 ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
```

## ✅ Verify All Services

Open your browser and check:

| Service | URL | Expected |
|---------|-----|----------|
| Backend | http://localhost:4000 | `{"message": "Welcome to the API"}` |
| Health Check | http://localhost:4000/health | `{"status": "healthy"}` |
| Elasticsearch | http://localhost:9200 | Cluster info JSON |
| Kibana | http://localhost:5601 | Kibana dashboard |
| ChromaDB | http://localhost:8000/api/v1/heartbeat | `{"nanosecond heartbeat": ...}` |
| Frontend | http://localhost:3000 | Email Manager dashboard |

## 🧪 Full System Test via Postman

### Setup Postman

1. Open Postman
2. Create a new Collection: "Email Manager API"
3. Set Base URL variable: `{{baseUrl}}` = `http://localhost:4000`

---

## 📋 Test Flow

### ✅ Test 1: Fetch Emails

**GET** `{{baseUrl}}/api/emails/status`

**Expected Response:**
```json
{
  "status": "success",
  "service": {
    "isInitialized": true,
    "accountCount": 2,
    "totalEmailsMonitored": 211
  },
  "accounts": [
    {
      "id": "account1",
      "name": "Gmail Primary",
      "isConnected": true,
      "emailCount": 127,
      "isIdleActive": true
    },
    {
      "id": "account2",
      "name": "Outlook Work",
      "isConnected": true,
      "emailCount": 84,
      "isIdleActive": true
    }
  ]
}
```

---

**GET** `{{baseUrl}}/api/emails/last30days`

**Expected Response:**
```json
{
  "status": "success",
  "emails": [
    {
      "uid": 1234,
      "accountId": "account1",
      "accountName": "Gmail Primary",
      "messageId": "<abc123@gmail.com>",
      "envelope": {
        "subject": "Meeting Request",
        "from": [
          {
            "name": "John Doe",
            "address": "john@example.com"
          }
        ],
        "to": [...],
        "date": "2024-01-15T10:30:00.000Z"
      },
      "flags": ["\\Seen"],
      "isRead": true
    }
  ],
  "count": 211,
  "accountBreakdown": {
    "account1": 127,
    "account2": 84
  }
}
```

---

### ✅ Test 2: Search via Elasticsearch

**POST** `{{baseUrl}}/api/search`

**Body (JSON):**
```json
{
  "query": "meeting",
  "limit": 10
}
```

**Expected Response:**
```json
{
  "status": "success",
  "results": {
    "total": 23,
    "hits": [
      {
        "uid": 1234,
        "accountId": "account1",
        "accountName": "Gmail Primary",
        "subject": "Meeting Request for Q1 Planning",
        "sender": {
          "name": "John Doe",
          "address": "john@example.com"
        },
        "date": "2024-01-15T10:30:00.000Z",
        "isRead": true
      }
    ],
    "took": 15,
    "maxScore": 2.34
  }
}
```

---

**POST** `{{baseUrl}}/api/search`

**Body (JSON) - Search by Category:**
```json
{
  "category": "Interested",
  "limit": 20
}
```

**Expected Response:**
```json
{
  "status": "success",
  "results": {
    "total": 12,
    "hits": [
      {
        "uid": 5678,
        "subject": "Re: Product Demo Interest",
        "classification": {
          "category": "Interested",
          "confidence": 0.95,
          "reasoning": "Email expresses clear interest in product demo",
          "classifiedAt": "2024-01-15T11:00:00.000Z"
        }
      }
    ]
  }
}
```

---

### ✅ Test 3: AI Email Classification

**GET** `{{baseUrl}}/api/classify/status`

**Expected Response:**
```json
{
  "status": "success",
  "isInitialized": true,
  "provider": "openai",
  "model": "gpt-3.5-turbo",
  "categories": [
    "Interested",
    "Meeting Booked",
    "Not Interested",
    "Spam",
    "Out of Office"
  ]
}
```

---

**POST** `{{baseUrl}}/api/classify/text`

**Body (JSON):**
```json
{
  "subject": "Re: Your Email Management Solution",
  "body": "Hi, thanks for reaching out! I'm very interested in learning more about your product. Could we schedule a demo call next week? I think this could really help our sales team.\n\nBest regards,\nSarah"
}
```

**Expected Response:**
```json
{
  "status": "success",
  "classification": {
    "category": "Interested",
    "confidence": 0.95,
    "reasoning": "Email shows clear interest in product and requests a demo call. Positive language and engagement.",
    "timestamp": "2024-01-15T12:00:00.000Z"
  }
}
```

---

**POST** `{{baseUrl}}/api/classify/text`

**Body (JSON) - Spam Example:**
```json
{
  "subject": "🎉 CONGRATULATIONS! You've WON $1,000,000",
  "body": "CLICK HERE NOW to claim your prize! Limited time offer!!!"
}
```

**Expected Response:**
```json
{
  "status": "success",
  "classification": {
    "category": "Spam",
    "confidence": 0.98,
    "reasoning": "Promotional content with excessive capitalization, clickbait subject, unrealistic offer.",
    "timestamp": "2024-01-15T12:01:00.000Z"
  }
}
```

---

### ✅ Test 4: Slack + Webhook Notifications

**GET** `{{baseUrl}}/api/notifications/status`

**Expected Response:**
```json
{
  "status": "success",
  "isInitialized": true,
  "slack": {
    "configured": true,
    "channelId": "C01234567"
  },
  "webhook": {
    "configured": true,
    "url": "https://webhook.site/your-unique-url"
  }
}
```

---

**POST** `{{baseUrl}}/api/notifications/test`

**Body (JSON):**
```json
{
  "type": "slack",
  "message": "Test notification from Postman"
}
```

**Expected Response:**
```json
{
  "status": "success",
  "message": "Test notification sent",
  "results": {
    "slack": {
      "success": true,
      "ts": "1705320000.123456"
    }
  }
}
```

**Check Your Slack:** You should see the test message!

---

**POST** `{{baseUrl}}/api/notifications/test`

**Body (JSON):**
```json
{
  "type": "webhook",
  "message": "Test webhook from Postman"
}
```

**Expected Response:**
```json
{
  "status": "success",
  "message": "Test notification sent",
  "results": {
    "webhook": {
      "success": true,
      "statusCode": 200
    }
  }
}
```

**Check webhook.site:** You should see the POST request!

---

**POST** `{{baseUrl}}/api/notifications/test`

**Body (JSON) - Both:**
```json
{
  "type": "both"
}
```

**Expected Response:**
```json
{
  "status": "success",
  "message": "Test notification sent",
  "results": {
    "slack": { "success": true },
    "webhook": { "success": true }
  }
}
```

---

### ✅ Test 5: Generate AI Reply (RAG)

**GET** `{{baseUrl}}/api/rag/status`

**Expected Response:**
```json
{
  "status": "success",
  "isInitialized": true,
  "documentCount": 16,
  "useOpenAI": true,
  "collectionName": "email_knowledge_base"
}
```

---

**POST** `{{baseUrl}}/api/rag/suggest-reply`

**Body (JSON) - Interested Prospect:**
```json
{
  "subject": "Interested in your email management platform",
  "body": "Hi,\n\nI'm the Sales Manager at TechCorp. My team is struggling to manage multiple email accounts and we keep missing interested leads in our crowded inboxes.\n\nDo you have features that can help with this? What's the pricing like?\n\nThanks,\nSarah Johnson",
  "from": "sarah@techcorp.com"
}
```

**Expected Response:**
```json
{
  "status": "success",
  "suggestion": {
    "suggestedReply": "Hi Sarah,\n\nThank you for reaching out! Our Email Management System is perfect for sales teams like yours.\n\nKey features that would help your team:\n\n• Multi-account IMAP support for Gmail, Outlook, and more\n• AI Classification that automatically identifies interested leads\n• Real-time Slack alerts when hot leads come in (so you never miss one!)\n• Full-text search to quickly find conversation history\n• Smart notifications for immediate follow-ups\n\nFor lead tracking specifically, our AI automatically categorizes emails as \"Interested\", \"Meeting Booked\", etc., with 85-95% accuracy. Your team gets instant Slack notifications for every interested lead.\n\nPricing:\n• Core email management: Free (self-hosted)\n• AI classification: ~$0.50 per 1,000 emails\n• Total typical cost: $10-30/month for small teams\n\nWould you like to schedule a 30-minute demo? I can show you the AI classification and notification system in action with your team's workflow.\n\nBest regards",
    "confidence": 0.92,
    "retrievedContext": [
      "[product] Our Email Management System is an AI-powered platform...",
      "[usecase] Sales Team Use Case...",
      "[product] AI Email Classification...",
      "[product] Smart Notifications...",
      "[product] Pricing Overview..."
    ],
    "reasoning": "Email shows clear interest in solving a specific pain point (managing multiple accounts, missing leads). Used sales team use case context and product features to highlight relevant capabilities. Included pricing since specifically asked. Encouraged next step (demo) to move conversation forward."
  }
}
```

---

**POST** `{{baseUrl}}/api/rag/suggest-reply`

**Body (JSON) - Demo Request:**
```json
{
  "subject": "Demo Request",
  "body": "I would like to see a demo of your product. When are you available next week?",
  "from": "john@startup.com"
}
```

**Expected Response:**
```json
{
  "status": "success",
  "suggestion": {
    "suggestedReply": "Hi John,\n\nI'd be happy to schedule a demo for you!\n\nOur product demo typically covers:\n• Multi-account email management in action\n• AI classification and categorization\n• Real-time search with Elasticsearch\n• Notification system (Slack/webhooks)\n• Reply suggestions with RAG\n\nThe demo takes about 30 minutes and we'll customize it to your specific use case.\n\nI have availability next week:\n• Tuesday 2-4 PM EST\n• Wednesday 10 AM - 12 PM EST\n• Thursday 1-5 PM EST\n\nDoes any of these times work for you? Or feel free to suggest another time.\n\nBest regards",
    "confidence": 0.88,
    "retrievedContext": [
      "[agenda] Product Demo Agenda..."
    ],
    "reasoning": "Direct demo request. Used demo agenda context to outline what will be covered and offered specific time slots."
  }
}
```

---

**POST** `{{baseUrl}}/api/rag/search`

**Body (JSON) - Search Knowledge Base:**
```json
{
  "query": "What AI features do you have?",
  "limit": 3
}
```

**Expected Response:**
```json
{
  "status": "success",
  "results": [
    {
      "content": "AI Email Classification automatically categorizes incoming emails...",
      "metadata": {
        "type": "product",
        "category": "ai-features",
        "title": "AI Email Classification"
      },
      "distance": 0.15
    },
    {
      "content": "RAG (Retrieval Augmented Generation) Reply Suggestions...",
      "metadata": {
        "type": "feature",
        "category": "ai-features",
        "title": "RAG Reply Suggestions"
      },
      "distance": 0.23
    }
  ],
  "count": 3
}
```

---

### ✅ Test 6: Frontend Verification

Open your browser:

**1. Dashboard** → http://localhost:3000

Should show:
- Service status (Backend, AI, Notifications)
- Recent emails with classifications
- Quick actions

**2. Email List** → http://localhost:3000/emails

Should show:
- Paginated list of emails (20 per page)
- Search bar
- Filters (Folder, Account, Category)
- Pagination controls

**3. Email Detail** → Click any email

Should show:
- Full email content
- Sender, subject, date
- AI classification with confidence
- Reasoning from AI

**4. Search Test**

In the search bar, type: `meeting`
Press Enter

Should show:
- Filtered results from Elasticsearch
- Highlighted search terms
- Relevant emails only

**5. Filter Test**

Use the dropdowns:
- Folder: "INBOX"
- Category: "Interested"

Should show:
- Only INBOX emails
- Only emails classified as "Interested"

---

## 🎉 Full Integration Test

### Scenario: New Email Arrives → AI → Notifications → Frontend

1. **Send yourself a test email** with subject: "Interested in your product"

2. **Watch Backend Console:**
```
📧 NEW EMAIL RECEIVED
   Account: Gmail Primary
   From: You
   Subject: Interested in your product
   Date: 1/15/2024, 3:00:00 PM
   Read: No

   🤖 Classified as: Interested (95%)
   🔍 Email indexed to Elasticsearch
   📤 Slack notification sent
   📤 Webhook triggered
```

3. **Check Slack:**
Should receive notification with email details

4. **Check webhook.site:**
Should see POST request with email data

5. **Refresh Frontend (http://localhost:3000/emails):**
Should see new email at the top with "Interested" badge

6. **Click the email:**
Should see full content + AI classification

7. **Generate Reply:**
```bash
# Via Postman
POST {{baseUrl}}/api/rag/suggest-reply
{
  "subject": "Interested in your product",
  "body": "...",
  "from": "your-email@example.com"
}
```

Should receive context-aware reply suggestion!

---

## 📊 Statistics Endpoint

**GET** `{{baseUrl}}/api/search/statistics`

**Expected Response:**
```json
{
  "status": "success",
  "statistics": {
    "by_account": [
      { "key": "Gmail Primary", "doc_count": 127 },
      { "key": "Outlook Work", "doc_count": 84 }
    ],
    "by_folder": [
      { "key": "INBOX", "doc_count": 180 },
      { "key": "Sent", "doc_count": 31 }
    ],
    "by_category": [
      { "key": "Interested", "doc_count": 12 },
      { "key": "Spam", "doc_count": 23 },
      { "key": "Meeting Booked", "doc_count": 5 }
    ],
    "unread_count": { "doc_count": 45 },
    "flagged_count": { "doc_count": 8 }
  }
}
```

---

## 🛑 Stop All Services

```bash
# Stop backend (Ctrl+C in backend terminal)
# Stop frontend (Ctrl+C in frontend terminal)

# Stop Docker services
docker-compose down

# Stop and remove volumes (careful: deletes data!)
docker-compose down -v
```

---

## 📦 Postman Collection

Import this JSON into Postman:

```json
{
  "info": {
    "name": "Email Manager API - Full Test",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "variable": [
    {
      "key": "baseUrl",
      "value": "http://localhost:4000",
      "type": "string"
    }
  ],
  "item": [
    {
      "name": "1. Health Check",
      "request": {
        "method": "GET",
        "url": "{{baseUrl}}/health"
      }
    },
    {
      "name": "2. Email Status",
      "request": {
        "method": "GET",
        "url": "{{baseUrl}}/api/emails/status"
      }
    },
    {
      "name": "3. Fetch Last 30 Days",
      "request": {
        "method": "GET",
        "url": "{{baseUrl}}/api/emails/last30days"
      }
    },
    {
      "name": "4. Search Emails",
      "request": {
        "method": "POST",
        "url": "{{baseUrl}}/api/search",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"query\": \"meeting\",\n  \"limit\": 10\n}"
        }
      }
    },
    {
      "name": "5. AI Classify",
      "request": {
        "method": "POST",
        "url": "{{baseUrl}}/api/classify/text",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"subject\": \"Re: Product Demo\",\n  \"body\": \"I'm very interested! Can we schedule a call?\"\n}"
        }
      }
    },
    {
      "name": "6. Test Slack Notification",
      "request": {
        "method": "POST",
        "url": "{{baseUrl}}/api/notifications/test",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"type\": \"slack\",\n  \"message\": \"Test from Postman\"\n}"
        }
      }
    },
    {
      "name": "7. Suggest Reply (RAG)",
      "request": {
        "method": "POST",
        "url": "{{baseUrl}}/api/rag/suggest-reply",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"subject\": \"Interested in your product\",\n  \"body\": \"Hi, I need help managing multiple email accounts for my sales team\",\n  \"from\": \"prospect@example.com\"\n}"
        }
      }
    },
    {
      "name": "8. Get Statistics",
      "request": {
        "method": "GET",
        "url": "{{baseUrl}}/api/search/statistics"
      }
    }
  ]
}
```

---

## ✅ Success Checklist

- [ ] Docker services running (Elasticsearch, ChromaDB, Kibana)
- [ ] Backend running on port 4000
- [ ] Frontend running on port 3000
- [ ] All health checks pass
- [ ] Emails fetched successfully
- [ ] Search returns results
- [ ] AI classification works
- [ ] Slack notification sent
- [ ] Webhook triggered
- [ ] Frontend displays emails
- [ ] RAG reply generated
- [ ] Full flow tested end-to-end

---

## 🎊 You're All Set!

Your complete email management system with AI is running! 🚀📧🤖🔮

**Next:** Customize the knowledge base, add your email accounts, and start automating your workflow!

