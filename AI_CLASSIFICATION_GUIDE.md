# AI Email Classification Guide

Automatically classify emails using OpenAI or Gemini AI into predefined categories.

## 🎯 Classification Categories

Emails are classified into these categories:

1. **Interested** - Positive responses, shows interest in products/services
2. **Meeting Booked** - Confirms or proposes meetings/calls
3. **Not Interested** - Declines offers, not interested
4. **Spam** - Promotional content, unsolicited marketing
5. **Out of Office** - Automated out-of-office replies
6. **Unknown** - Unable to classify (fallback)

## 🚀 Quick Setup

### 1. Choose Your AI Provider

**Option A: OpenAI (Recommended)**

1. Get API key from https://platform.openai.com/api-keys
2. Add to `backend/.env`:
   ```env
   OPENAI_API_KEY=sk-your-key-here
   OPENAI_MODEL=gpt-3.5-turbo
   ```

**Option B: Google Gemini**

1. Get API key from https://makersuite.google.com/app/apikey
2. Add to `backend/.env`:
   ```env
   GEMINI_API_KEY=your-key-here
   GEMINI_MODEL=gemini-pro
   ```

### 2. Install Dependencies

```bash
cd backend
pnpm install
```

This installs:
- `openai` - OpenAI API client
- `@google/generative-ai` - Google Gemini client

### 3. Start the Server

```bash
pnpm dev
```

You'll see:
```
🤖 Initializing AI Service (openai)...
✅ AI Service initialized with openai
```

## 🎨 How It Works

### Automatic Classification

New emails are automatically classified as they arrive:

```
📧 NEW EMAIL RECEIVED
   Account: Gmail Primary
   From: John Doe (john@example.com)
   Subject: Re: Your Product Demo
   Date: 1/15/2024, 10:30:00 AM
   Read: No

   🤖 Classified as: Interested (85%)
   🔍 Email indexed to Elasticsearch
```

### What Gets Classified

- ✅ Subject line
- ✅ Sender information  
- ✅ Email date
- ✅ Flags (read, flagged, etc.)
- ✅ Brief content preview

### Where Classifications Are Stored

- **Elasticsearch** - Stored with each indexed email
- **Searchable** - Filter emails by category
- **Statistics** - View classification breakdown

## 📡 API Endpoints

All classification endpoints are at `/api/classify/*`

### Get Service Status

```bash
GET /api/classify/status
```

Response:
```json
{
  "status": "success",
  "provider": "openai",
  "isInitialized": true,
  "totalClassifications": 127
}
```

### Get Available Categories

```bash
GET /api/classify/categories
```

Response:
```json
{
  "status": "success",
  "categories": [
    "Interested",
    "Meeting Booked",
    "Not Interested",
    "Spam",
    "Out of Office",
    "Unknown"
  ]
}
```

### Classify Text (Testing)

```bash
POST /api/classify/text
Content-Type: application/json

{
  "subject": "Re: Product Demo Request",
  "from": "john@example.com",
  "body": "Thanks for reaching out! I'd love to schedule a demo."
}
```

Response:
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

### Classify Specific Email

```bash
POST /api/classify/email/:accountId/:uid
```

Example:
```bash
curl -X POST http://localhost:4000/api/classify/email/account1/12345
```

Response:
```json
{
  "status": "success",
  "email": {
    "uid": 12345,
    "subject": "Meeting Tomorrow",
    "from": "boss@company.com"
  },
  "classification": {
    "category": "Meeting Booked",
    "confidence": 0.95,
    "reasoning": "Confirms scheduled meeting",
    "timestamp": "2024-01-15T10:30:00.000Z"
  }
}
```

### Batch Classify Emails

```bash
POST /api/classify/batch/:accountId?limit=50
```

Example:
```bash
curl -X POST "http://localhost:4000/api/classify/batch/account1?limit=20"
```

Response:
```json
{
  "status": "success",
  "accountId": "account1",
  "total": 20,
  "classifications": [
    { "uid": 123, "category": "Interested", "confidence": 0.85 },
    { "uid": 124, "category": "Spam", "confidence": 0.92 },
    { "uid": 125, "category": "Meeting Booked", "confidence": 0.88 }
  ]
}
```

## 🔍 Search by Classification

### Using Elasticsearch Search

```bash
POST /api/search
Content-Type: application/json

{
  "category": "Interested",
  "limit": 20
}
```

### Using Simple Emails API

```bash
GET /emails?category=Interested&limit=20
```

### Get All Interested Emails

```bash
curl "http://localhost:4000/emails?category=Interested"
```

### Get Spam Emails

```bash
curl "http://localhost:4000/emails?category=Spam"
```

### Get Meetings from Specific Account

```bash
curl "http://localhost:4000/emails?category=Meeting%20Booked&account=account1"
```

## 📊 Statistics

Get classification statistics:

```bash
GET /api/search/statistics
```

Response includes:
```json
{
  "status": "success",
  "statistics": {
    ...
    "by_category": {
      "buckets": [
        { "key": "Interested", "doc_count": 45 },
        { "key": "Spam", "doc_count": 32 },
        { "key": "Meeting Booked", "doc_count": 15 },
        { "key": "Not Interested", "doc_count": 8 },
        { "key": "Out of Office", "doc_count": 5 }
      ]
    }
  }
}
```

## 💻 Programmatic Usage

### In Your Code

```typescript
import { aiService } from './services/aiService.js';
import { emailService } from './services/emailService.js';

// Classify an email
const emails = await emailService.fetchLast30Days('account1');
const classification = await aiService.classifyEmail(emails[0]);

console.log(`Category: ${classification.category}`);
console.log(`Confidence: ${Math.round(classification.confidence * 100)}%`);
console.log(`Reasoning: ${classification.reasoning}`);
```

### Batch Classification

```typescript
// Classify multiple emails
const classifications = await aiService.classifyBatch(emails);

for (const [uid, classification] of classifications) {
  console.log(`Email ${uid}: ${classification.category}`);
}
```

### Listen to Classification Events

```typescript
aiService.on('emailClassified', (data) => {
  console.log('Email classified:', data.classification.category);
  
  // Your custom logic
  if (data.classification.category === 'Interested') {
    // Send notification to sales team
    notifySalesTeam(data.email);
  }
});
```

## 🎯 Use Cases

### 1. Auto-Sort Inbox

Filter interesting leads automatically:

```typescript
emailService.on('newEmail', async (email) => {
  const classification = await aiService.classifyEmail(email);
  
  if (classification.category === 'Interested') {
    // Move to "Hot Leads" folder
    await moveToFolder(email, 'Hot Leads');
  } else if (classification.category === 'Spam') {
    // Auto-delete or move to spam
    await moveToSpam(email);
  }
});
```

### 2. Sales Dashboard

```typescript
// Get all interested prospects
const interested = await elasticsearchService.search({
  category: 'Interested',
  isRead: false
});

// Get meetings scheduled
const meetings = await elasticsearchService.search({
  category: 'Meeting Booked',
  startDate: new Date('2024-01-01')
});

dashboard.update({
  leads: interested.total,
  meetings: meetings.total
});
```

### 3. Auto-Responder

```typescript
emailService.on('newEmail', async (email) => {
  const classification = await aiService.classifyEmail(email);
  
  if (classification.category === 'Out of Office') {
    // Skip auto-response
    return;
  }
  
  if (classification.category === 'Interested') {
    // Send personalized follow-up
    await sendFollowUp(email);
  }
});
```

### 4. Email Analytics

```typescript
// Generate monthly report
const stats = await elasticsearchService.getStatistics();
const categories = stats.by_category.buckets;

const report = {
  month: 'January 2024',
  interested: categories.find(c => c.key === 'Interested')?.doc_count || 0,
  meetings: categories.find(c => c.key === 'Meeting Booked')?.doc_count || 0,
  spam: categories.find(c => c.key === 'Spam')?.doc_count || 0
};
```

## ⚙️ Configuration

### Model Selection

**OpenAI Models:**
```env
# Fast and cheap (recommended)
OPENAI_MODEL=gpt-3.5-turbo

# More accurate but expensive
OPENAI_MODEL=gpt-4

# Latest model
OPENAI_MODEL=gpt-4-turbo-preview
```

**Gemini Models:**
```env
# Standard model
GEMINI_MODEL=gemini-pro

# Pro model (when available)
GEMINI_MODEL=gemini-pro-vision
```

### Cost Considerations

**OpenAI GPT-3.5-turbo:**
- ~$0.0005 per classification
- 1,000 emails = ~$0.50
- 10,000 emails = ~$5.00

**OpenAI GPT-4:**
- ~$0.015 per classification  
- 1,000 emails = ~$15.00

**Gemini Pro:**
- Free tier available
- Check Google AI pricing

## 🐛 Troubleshooting

### AI Service Not Initializing

```
⚠️  AI Service not available: OPENAI_API_KEY not configured
   Emails will not be auto-classified
```

**Solution:**
1. Add API key to `.env`
2. Restart server

### Classification Failing

Check API quota and credits:
- OpenAI: https://platform.openai.com/usage
- Gemini: https://makersuite.google.com/

### Rate Limiting

Batch classification includes automatic rate limiting:
- Processes 5 emails at a time
- 1 second delay between batches
- Prevents API rate limit errors

### Invalid API Key

```
Error: 401 Unauthorized
```

**Solution:**
- Verify API key is correct
- Check if key has required permissions
- Ensure sufficient credits

## 🔒 Security Best Practices

1. **Never commit API keys**
   - Use `.env` files
   - Add `.env` to `.gitignore`

2. **Rotate keys regularly**
   - Generate new keys monthly
   - Revoke old keys

3. **Monitor usage**
   - Set up billing alerts
   - Track API costs

4. **Limit access**
   - Use separate keys for dev/prod
   - Restrict key permissions

## 📈 Performance Tips

1. **Batch processing** - Use `/api/classify/batch` for multiple emails
2. **Async processing** - Classifications happen in background
3. **Cache results** - Classifications stored in Elasticsearch
4. **Rate limiting** - Built-in delays prevent API errors

## 🎉 Summary

The AI Classification system provides:

✅ **Automatic** - Classifies new emails in real-time  
✅ **Accurate** - Uses advanced AI models  
✅ **Fast** - Results in seconds  
✅ **Searchable** - Filter by category in Elasticsearch  
✅ **Flexible** - Choose OpenAI or Gemini  
✅ **Event-driven** - React to classifications  
✅ **RESTful API** - Easy integration  
✅ **Cost-effective** - Pennies per email  

Start classifying your emails intelligently! 🤖📧

