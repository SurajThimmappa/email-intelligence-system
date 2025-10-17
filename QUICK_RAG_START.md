# Quick Start: RAG Reply Suggestions 🔮

Get AI-powered reply suggestions with context in **5 minutes**!

## 1. Start ChromaDB (30 seconds)

```bash
# Start with Docker Compose
docker-compose up -d chromadb

# Verify it's running
curl http://localhost:8000/api/v1/heartbeat
```

## 2. Configure API Key (1 minute)

Add to `backend/.env`:

```env
# Use OpenAI (recommended)
OPENAI_API_KEY=sk-your-key-here

# OR use Gemini
GEMINI_API_KEY=your-gemini-key
```

## 3. Start Backend (1 minute)

```bash
cd backend
pnpm install  # If not done already
pnpm dev
```

You'll see:
```
🔮 Initializing RAG Service...
✅ ChromaDB collection: email_knowledge_base
✅ Using OpenAI for embeddings and generation
📚 Loading product knowledge base...
✅ Loaded 16 documents into knowledge base
✅ RAG Service initialized (16 documents in knowledge base)
```

## 4. Test Reply Suggestion (2 minutes)

### Method 1: cURL

```bash
curl -X POST http://localhost:4000/api/rag/suggest-reply \
  -H "Content-Type: application/json" \
  -d '{
    "subject": "Interested in your product",
    "body": "Hi, I need help managing multiple email accounts for my sales team. Do you have features for lead tracking?",
    "from": "prospect@example.com"
  }'
```

### Method 2: JavaScript/Frontend

```javascript
const response = await fetch('http://localhost:4000/api/rag/suggest-reply', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    subject: 'Interested in your product',
    body: 'Hi, I need help managing multiple email accounts...',
    from: 'prospect@example.com'
  })
});

const { suggestion } = await response.json();
console.log(suggestion.suggestedReply);
```

### Expected Response:

```json
{
  "status": "success",
  "suggestion": {
    "suggestedReply": "Hi there,\n\nThank you for reaching out! Our Email Management System is perfect for sales teams...",
    "confidence": 0.92,
    "retrievedContext": [
      "[product] Our Email Management System is an AI-powered platform...",
      "[usecase] Sales Team Use Case..."
    ],
    "reasoning": "Email shows interest in product. Used sales team use case and product features..."
  }
}
```

## 5. Customize Knowledge Base (Optional)

Edit `backend/src/data/productKnowledge.ts`:

```typescript
export const productKnowledge = [
  {
    id: 'my-custom-info',
    content: 'Your company/product information here...',
    metadata: {
      type: 'product',
      category: 'features',
      title: 'My Feature'
    }
  },
  // ... existing documents
];
```

Then restart backend to reload:
```bash
pnpm dev
```

## 🎯 Quick Test Scenarios

### 1. Demo Request
```bash
curl -X POST http://localhost:4000/api/rag/suggest-reply \
  -H "Content-Type: application/json" \
  -d '{"subject":"Demo Request","body":"I would like to see a demo","from":"john@example.com"}'
```

### 2. Pricing Question
```bash
curl -X POST http://localhost:4000/api/rag/suggest-reply \
  -H "Content-Type: application/json" \
  -d '{"subject":"Pricing","body":"What are your prices?","from":"mary@startup.com"}'
```

### 3. Security Question
```bash
curl -X POST http://localhost:4000/api/rag/suggest-reply \
  -H "Content-Type: application/json" \
  -d '{"subject":"Security","body":"Is my data secure?","from":"tech@enterprise.com"}'
```

## 📊 Check Status

```bash
# RAG service status
curl http://localhost:4000/api/rag/status

# Search knowledge base
curl -X POST http://localhost:4000/api/rag/search \
  -H "Content-Type: application/json" \
  -d '{"query":"AI features","limit":3}'
```

## 🔧 Troubleshooting

### ChromaDB not running
```
⚠️  RAG Service not available: Connection refused
```
**Fix:** `docker-compose up -d chromadb`

### No API key
```
⚠️  RAG Service not available: No AI service configured
```
**Fix:** Add `OPENAI_API_KEY` or `GEMINI_API_KEY` to `.env`

### Port 8000 in use
```bash
# Change ChromaDB port
docker run -p 8001:8000 chromadb/chroma

# Update .env
CHROMA_URL=http://localhost:8001
```

## 💰 Cost Estimate

Using OpenAI GPT-3.5:
- Embedding: ~$0.0001 per email
- Reply generation: ~$0.002 per reply
- **Total: ~$2/month for 1,000 replies**

Using Gemini:
- Free tier available
- Lower cost than OpenAI

## 🎉 You're Done!

You now have:
✅ ChromaDB vector database running  
✅ 16 product documents loaded  
✅ AI-powered reply suggestions  
✅ Context-aware responses  

**Next Steps:**
- See `RAG_REPLY_GUIDE.md` for full documentation
- Edit `productKnowledge.ts` with your company info
- Use GPT-4 for higher quality (set `OPENAI_MODEL=gpt-4`)
- Integrate with your email workflow

---

*Setup time: 5 minutes*  
*Cost: ~$2/month (GPT-3.5) or Free (Gemini)*  
*Knowledge base: 16 documents (expandable)*

