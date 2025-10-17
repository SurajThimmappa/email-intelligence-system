# ⚡ Quick Setup Guide - AI Email Classification

Get started with AI-powered email classification in 5 minutes!

## 🎯 What You'll Get

- ✅ Multi-account email monitoring (Gmail, Outlook)
- ✅ Real-time email notifications
- ✅ Automatic AI classification
- ✅ Elasticsearch search
- ✅ REST API endpoints

## 📋 Prerequisites

1. **Node.js** 18+ installed
2. **pnpm** installed (`npm install -g pnpm`)
3. **Docker** installed (for Elasticsearch)
4. **Email accounts** (Gmail or Outlook)
5. **AI API key** (OpenAI or Gemini)

## 🚀 Step-by-Step Setup

### Step 1: Install Dependencies

```bash
# Install root dependencies
pnpm install

# Navigate to backend
cd backend

# Install backend dependencies
pnpm install
```

### Step 2: Start Elasticsearch

```bash
# From project root
docker-compose up -d

# Wait 30 seconds for Elasticsearch to start
# Verify at: http://localhost:9200
```

### Step 3: Configure Environment

Create `backend/.env`:

```env
# Server
PORT=4000
NODE_ENV=development

# Elasticsearch
ELASTICSEARCH_NODE=http://localhost:9200

# OpenAI (RECOMMENDED - Get key from https://platform.openai.com/api-keys)
OPENAI_API_KEY=sk-your-openai-key-here
OPENAI_MODEL=gpt-3.5-turbo

# OR Gemini (Alternative - Get key from https://makersuite.google.com/app/apikey)
# GEMINI_API_KEY=your-gemini-key-here
# GEMINI_MODEL=gemini-pro

# Gmail Account 1
IMAP_ACCOUNT1_NAME=Gmail Primary
IMAP_ACCOUNT1_HOST=imap.gmail.com
IMAP_ACCOUNT1_PORT=993
IMAP_ACCOUNT1_USER=your-email@gmail.com
IMAP_ACCOUNT1_PASSWORD=your-app-password
IMAP_ACCOUNT1_SECURE=true
IMAP_ACCOUNT1_ENABLED=true

# Outlook Account 2 (Optional)
IMAP_ACCOUNT2_NAME=Outlook Work
IMAP_ACCOUNT2_HOST=outlook.office365.com
IMAP_ACCOUNT2_PORT=993
IMAP_ACCOUNT2_USER=your-email@outlook.com
IMAP_ACCOUNT2_PASSWORD=your-password
IMAP_ACCOUNT2_SECURE=true
IMAP_ACCOUNT2_ENABLED=false
```

### Step 4: Get Email Credentials

**For Gmail:**
1. Enable 2FA: https://myaccount.google.com/security
2. Generate App Password: https://myaccount.google.com/apppasswords
3. Copy the 16-character password

**For Outlook:**
1. Use your regular password
2. No special setup needed

### Step 5: Get AI API Key

**OpenAI (Recommended):**
1. Sign up: https://platform.openai.com/signup
2. Add payment method (required)
3. Create API key: https://platform.openai.com/api-keys
4. Copy key (starts with `sk-`)

**Cost:** ~$0.50 per 1,000 emails with GPT-3.5-turbo

**Gemini (Free Alternative):**
1. Sign up: https://makersuite.google.com/
2. Get API key: https://makersuite.google.com/app/apikey
3. Free tier available

### Step 6: Start the Server

```bash
cd backend
pnpm dev
```

You should see:

```
🚀 Server is running on http://localhost:4000
Environment: development

🤖 Initializing AI Service (openai)...
✅ AI Service initialized with openai

🔍 Connecting to Elasticsearch...
✅ Elasticsearch connected: docker-cluster

📧 Initializing Email Service...
✅ Account connected: Gmail Primary
🔄 IDLE mode started: Gmail Primary

✨ Email Service Ready!
   1 account(s) connected and monitoring for new emails

🔍 Indexing emails to Elasticsearch...
📥 Fetched 127 email(s) from Gmail Primary
✅ Total emails indexed: 127
```

## ✅ Test Your Setup

### 1. Check Health

```bash
curl http://localhost:4000/health
```

### 2. Get AI Status

```bash
curl http://localhost:4000/api/classify/status
```

### 3. Get Recent Emails

```bash
curl "http://localhost:4000/emails/recent?limit=5"
```

### 4. Search for Interested Emails

```bash
curl "http://localhost:4000/emails?category=Interested"
```

### 5. Classify an Email

```bash
curl -X POST http://localhost:4000/api/classify/text \
  -H "Content-Type: application/json" \
  -d '{
    "subject": "Re: Product Demo Request",
    "from": "customer@example.com",
    "body": "Thanks! I would love to schedule a demo."
  }'
```

Expected response:
```json
{
  "status": "success",
  "classification": {
    "category": "Interested",
    "confidence": 0.92,
    "reasoning": "Shows clear interest in scheduling a demo",
    "timestamp": "2024-01-15T10:30:00.000Z"
  }
}
```

## 🎉 Send a Test Email

1. Send an email to your configured Gmail/Outlook account
2. Watch the console for real-time classification:

```
📧 NEW EMAIL RECEIVED
   Account: Gmail Primary
   From: Test User (test@example.com)
   Subject: Meeting Tomorrow at 3pm
   Date: 1/15/2024, 10:30:00 AM
   Read: No

   🤖 Classified as: Meeting Booked (95%)
   🔍 Email indexed to Elasticsearch
```

## 📖 Next Steps

### Explore the API

Check out these guides:
- **AI Classification** - See `AI_CLASSIFICATION_GUIDE.md`
- **Simple Email API** - See `EMAILS_API_GUIDE.md`
- **Elasticsearch** - See `ELASTICSEARCH_GUIDE.md`
- **IMAP Setup** - See `backend/IMAP_GUIDE.md`

### Use Cases

1. **Auto-Sort Inbox** - Filter hot leads automatically
2. **Sales Dashboard** - Track interested prospects
3. **Meeting Scheduler** - Auto-detect meeting confirmations
4. **Spam Filter** - Identify and remove spam
5. **Email Analytics** - Generate reports by category

### Example: Get All Interested Leads

```bash
curl "http://localhost:4000/emails?category=Interested&isRead=false"
```

### Example: Batch Classify Old Emails

```bash
curl -X POST "http://localhost:4000/api/classify/batch/account1?limit=50"
```

## 🐛 Troubleshooting

### Port Already in Use

```bash
# Change PORT in backend/.env
PORT=5000
```

### Elasticsearch Not Starting

```bash
# Check Docker
docker ps

# Restart Elasticsearch
docker-compose restart elasticsearch
```

### IMAP Connection Failed

- Verify credentials
- For Gmail: Use App Password, not regular password
- Check firewall settings
- Ensure IMAP is enabled in email settings

### AI Service Not Initializing

```
⚠️  AI Service not available: OPENAI_API_KEY not configured
```

**Solution:** Add `OPENAI_API_KEY` to `.env` and restart server

### Classification Not Working

- Check API key is valid
- Verify sufficient credits/quota
- Check console for error messages

## 💡 Pro Tips

1. **Start Small** - Test with one account first
2. **Monitor Costs** - Track OpenAI usage at https://platform.openai.com/usage
3. **Use GPT-3.5** - Much cheaper than GPT-4, still accurate
4. **Batch Process** - Classify multiple emails at once for efficiency
5. **Cache Results** - Classifications stored in Elasticsearch, no re-classification needed

## 🎯 Summary

You now have:

✅ Backend server running on http://localhost:4000  
✅ Elasticsearch running on http://localhost:9200  
✅ Email accounts connected and monitoring  
✅ AI classification active  
✅ REST API ready for requests  

**Start building your email automation! 🚀**

## 📞 Need Help?

- Check the detailed guides in the documentation
- Review error messages in console
- Verify environment variables
- Test individual components

Happy coding! 🎉

