# AI Email Classification Setup

Quick guide for setting up AI-powered email classification.

## 🎯 Categories

Emails are automatically classified into:

- **Interested** - Positive responses, interest in products/services
- **Meeting Booked** - Meeting confirmations/proposals
- **Not Interested** - Declines, not interested
- **Spam** - Promotional content, unsolicited emails
- **Out of Office** - Automated OOO replies
- **Unknown** - Cannot classify (fallback)

## 🔑 Get API Keys

### Option 1: OpenAI (Recommended)

1. Sign up at https://platform.openai.com/signup
2. Add payment method (required for API access)
3. Create API key at https://platform.openai.com/api-keys
4. Copy the key (starts with `sk-`)

**Cost:** ~$0.0005 per email (GPT-3.5-turbo)
- 1,000 emails = ~$0.50
- 10,000 emails = ~$5.00

### Option 2: Google Gemini (Free Tier Available)

1. Sign up at https://makersuite.google.com/
2. Get API key at https://makersuite.google.com/app/apikey
3. Copy the key

**Cost:** Free tier available, check current pricing

## ⚙️ Configuration

Add to `backend/.env`:

```env
# OpenAI (Choose this OR Gemini below)
OPENAI_API_KEY=sk-your-openai-key-here
OPENAI_MODEL=gpt-3.5-turbo

# OR Gemini
# GEMINI_API_KEY=AIzaSyB7oUszgVe8gYDImY_yI2NJxuRcCZ-EUYs
# GEMINI_MODEL=gemini-pro
```

The system will automatically use whichever key you configure.

## 🚀 Usage

Once configured, emails are automatically classified as they arrive:

```
📧 NEW EMAIL RECEIVED
   Account: Gmail Primary
   From: John Doe
   Subject: Re: Your Product Demo
   🤖 Classified as: Interested (92%)
   🔍 Email indexed to Elasticsearch
```

## 📡 API Endpoints

```bash
# Get AI service status
curl http://localhost:4000/api/classify/status

# Get categories
curl http://localhost:4000/api/classify/categories

# Test classification
curl -X POST http://localhost:4000/api/classify/text \
  -H "Content-Type: application/json" \
  -d '{"subject":"Meeting tomorrow at 3pm","from":"boss@company.com"}'

# Classify existing email
curl -X POST http://localhost:4000/api/classify/email/account1/12345

# Batch classify
curl -X POST http://localhost:4000/api/classify/batch/account1?limit=50
```

## 🔍 Search by Category

```bash
# Get all interested emails
curl "http://localhost:4000/emails?category=Interested"

# Get unread meetings
curl "http://localhost:4000/emails?category=Meeting%20Booked&isRead=false"

# Get spam
curl "http://localhost:4000/emails?category=Spam"
```

## 🎓 Learn More

See `../AI_CLASSIFICATION_GUIDE.md` for comprehensive documentation.

## 💡 Tips

1. **Start with GPT-3.5** - Much cheaper than GPT-4, still very accurate
2. **Monitor costs** - Check usage at https://platform.openai.com/usage
3. **Batch process** - Use batch endpoint for multiple emails
4. **Set budgets** - Configure billing alerts in OpenAI dashboard

