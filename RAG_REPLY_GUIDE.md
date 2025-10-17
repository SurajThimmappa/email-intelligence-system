# RAG Reply Suggestions Guide

## 🎯 What is RAG?

**RAG (Retrieval Augmented Generation)** combines:
1. **Vector Database** - Stores company knowledge as embeddings
2. **Semantic Search** - Finds relevant context for each email
3. **LLM Generation** - Creates personalized replies using retrieved context

## 🚀 Quick Start

### 1. Start ChromaDB

```bash
# Using Docker Compose (recommended)
docker-compose up -d chromadb

# Or standalone
docker run -p 8000:8000 chromadb/chroma
```

### 2. Install Dependencies

```bash
cd backend
pnpm install
```

This installs:
- `chromadb` - Vector database client
- Uses existing `openai` or `@google/generative-ai`

### 3. Configure Environment

Already configured if you have OpenAI or Gemini API key:

```env
# .env
OPENAI_API_KEY=sk-your-key-here
# OR
GEMINI_API_KEY=your-gemini-key

# Optional: Custom ChromaDB URL
CHROMA_URL=http://localhost:8000
```

### 4. Start Backend

```bash
cd backend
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

## 📡 API Endpoints

### Suggest Reply

**POST** `/api/rag/suggest-reply`

Generate a context-aware reply suggestion for an email.

**Request:**
```json
{
  "subject": "Interested in your email management system",
  "body": "Hi, I'm looking for a solution to manage multiple email accounts for my sales team. Do you have any features for lead tracking?",
  "from": "john@example.com"
}
```

**Response:**
```json
{
  "status": "success",
  "suggestion": {
    "suggestedReply": "Hi John,\n\nThank you for your interest! Our Email Management System is perfect for sales teams managing multiple accounts.\n\nKey features that would help your team:\n- Multi-account IMAP support for Gmail, Outlook, and more\n- AI Classification that automatically identifies interested leads\n- Real-time Slack alerts when hot leads come in\n- Full-text search to quickly find conversation history\n\nFor lead tracking specifically, our AI automatically categorizes emails as \"Interested\", \"Meeting Booked\", etc., with 85-95% accuracy. Your team will get instant Slack notifications for every interested lead.\n\nWould you like to schedule a 30-minute demo? I can show you the AI classification and notification system in action.\n\nBest regards",
    "confidence": 0.92,
    "retrievedContext": [
      "[product] Our Email Management System is an AI-powered platform...",
      "[product] AI Email Classification automatically categorizes...",
      "[usecase] Sales Team Use Case..."
    ],
    "reasoning": "Email shows clear interest in product. Used sales team use case context and product features to highlight relevant capabilities. Encouraged next step (demo) to move conversation forward."
  }
}
```

### Search Knowledge Base

**POST** `/api/rag/search`

Search the vector database for relevant information.

**Request:**
```json
{
  "query": "pricing and costs",
  "limit": 5
}
```

**Response:**
```json
{
  "status": "success",
  "results": [
    {
      "content": "Pricing Overview: Core Email Management: Free...",
      "metadata": {
        "type": "product",
        "category": "pricing",
        "title": "Pricing"
      },
      "distance": 0.23
    }
  ],
  "count": 5
}
```

### Get Status

**GET** `/api/rag/status`

**Response:**
```json
{
  "status": "success",
  "isInitialized": true,
  "documentCount": 16,
  "useOpenAI": true,
  "collectionName": "email_knowledge_base"
}
```

### Load Knowledge Base

**POST** `/api/rag/load-knowledge`

Manually reload product knowledge (automatically done on startup).

**Response:**
```json
{
  "status": "success",
  "message": "Loaded 16 documents into knowledge base",
  "count": 16
}
```

### Clear Knowledge Base

**DELETE** `/api/rag/knowledge`

Clear all documents (useful for testing).

## 🧪 Testing

### Test Reply Suggestion

```bash
curl -X POST http://localhost:4000/api/rag/suggest-reply \
  -H "Content-Type: application/json" \
  -d '{
    "subject": "Demo request",
    "body": "I would like to see a demo of your product",
    "from": "customer@example.com"
  }'
```

### Test Search

```bash
curl -X POST http://localhost:4000/api/rag/search \
  -H "Content-Type: application/json" \
  -d '{"query": "AI classification features", "limit": 3}'
```

### Check Status

```bash
curl http://localhost:4000/api/rag/status
```

## 📚 Knowledge Base

The system includes pre-loaded knowledge about:

### Products (5 documents)
- Email Management System
- AI Email Classification
- Smart Notifications
- Elasticsearch Search
- RAG Reply Suggestions

### Features (2 documents)
- RAG Reply Suggestions
- Multi-Account Support

### Pricing (1 document)
- Pricing overview with cost breakdowns

### Use Cases (2 documents)
- Sales Team workflows
- Support Team workflows

### FAQs (3 documents)
- Setup time
- Security & Privacy
- Integrations

### Agenda (3 documents)
- Product Demo structure
- Free Trial details
- Customer Support info

## 💡 How It Works

### 1. Document Storage

```typescript
// Product knowledge is stored as embeddings
{
  id: 'product-ai-classification',
  content: 'AI Email Classification automatically categorizes...',
  metadata: {
    type: 'product',
    category: 'ai-features',
    title: 'AI Email Classification'
  }
}
```

### 2. Embedding Generation

- **OpenAI**: Uses `text-embedding-ada-002` model
- **Gemini**: Uses built-in embedding (via ChromaDB)

### 3. Semantic Search

When an email arrives:
1. Convert email to embedding
2. Search ChromaDB for similar documents (cosine similarity)
3. Retrieve top 5 most relevant pieces of context

### 4. Reply Generation

```
Incoming Email + Retrieved Context → LLM → Suggested Reply
```

The LLM (OpenAI/Gemini) generates a reply that:
- Addresses the email content
- Uses accurate product information
- Maintains professional tone
- Encourages next steps

## 🎨 Customization

### Add Your Own Knowledge

Edit `backend/src/data/productKnowledge.ts`:

```typescript
export const productKnowledge = [
  {
    id: 'custom-feature',
    content: `Your custom product information here...`,
    metadata: {
      type: 'product',
      category: 'your-category',
      title: 'Custom Feature'
    }
  },
  // ... more documents
];
```

### Change LLM Model

```env
# Use GPT-4 for better quality
OPENAI_MODEL=gpt-4

# Or GPT-3.5 for lower cost
OPENAI_MODEL=gpt-3.5-turbo
```

### Adjust Context Retrieval

Edit `backend/src/services/ragService.ts`:

```typescript
// Retrieve more context (default: 5)
const results = await this.collection.query({
  queryTexts: [query],
  nResults: 10, // Increase to 10
});
```

### Customize Reply Prompt

Edit the prompt in `generateReplyWithContext()` method to change:
- Tone (formal, casual, technical)
- Length (brief, detailed)
- Focus (sales, support, technical)

## 📊 Cost Breakdown

### Embedding Costs (OpenAI)

- Model: `text-embedding-ada-002`
- Cost: $0.0001 per 1K tokens
- Initial knowledge base (16 documents): ~$0.002
- Per email embedding: ~$0.0001

### Reply Generation Costs

- GPT-3.5-turbo: ~$0.002 per reply
- GPT-4: ~$0.06 per reply

### ChromaDB

- Free (open source)
- Runs locally via Docker

### Monthly Estimate

For 1,000 replies per month:
- GPT-3.5: $2-3/month
- GPT-4: $60-70/month

## 🔧 Advanced Configuration

### Use Pinecone Instead

To use Pinecone instead of ChromaDB:

1. Sign up at https://www.pinecone.io/
2. Get API key and create index
3. Install: `pnpm add @pinecone-database/pinecone`
4. Modify `ragService.ts` to use Pinecone client

### Custom Embedding Models

To use different embedding models:

```typescript
// In ragService.ts
const response = await this.openai.embeddings.create({
  model: 'text-embedding-3-large', // Newer model
  input: texts,
});
```

### Persistent Storage

ChromaDB data persists in Docker volume `chromadb_data`.

To backup:
```bash
docker run --rm -v chromadb_data:/data \
  -v $(pwd):/backup \
  alpine tar czf /backup/chromadb-backup.tar.gz /data
```

## 🐛 Troubleshooting

### ChromaDB Not Starting

```
⚠️  RAG Service not available: Connection refused
```

**Solution:**
```bash
docker-compose up -d chromadb
# Or
docker run -p 8000:8000 chromadb/chroma
```

### No Documents in Knowledge Base

```bash
# Reload manually
curl -X POST http://localhost:4000/api/rag/load-knowledge
```

### Low Quality Replies

1. Use GPT-4 instead of GPT-3.5
2. Add more detailed product knowledge
3. Increase context retrieval (nResults)
4. Adjust prompt temperature

### Slow Response

- Embeddings are cached by ChromaDB
- First query may be slower
- Use GPT-3.5 instead of GPT-4

## 🎓 Use Cases

### 1. Sales Outreach

```typescript
// Automatically suggest replies for interested leads
if (email.category === 'Interested') {
  const suggestion = await ragService.suggestReply(
    email.subject,
    email.body,
    email.from
  );
  // Send to sales rep via Slack
}
```

### 2. Support Tickets

```typescript
// Suggest replies with knowledge base context
const suggestion = await ragService.suggestReply(
  'How do I setup Gmail?',
  'I need help configuring my Gmail account',
  'customer@example.com'
);
// Shows setup instructions from knowledge base
```

### 3. FAQs

```typescript
// Search knowledge base for answers
const results = await ragService.searchKnowledgeBase(
  'What is the pricing?'
);
// Returns pricing document
```

## 📈 Benefits

✅ **Faster Response Times** - Instant reply suggestions  
✅ **Consistent Messaging** - All replies use approved content  
✅ **Accurate Information** - No hallucinations, uses real knowledge  
✅ **Context-Aware** - Understands customer intent  
✅ **Scalable** - Handles growing knowledge base  
✅ **Easy Updates** - Just update productKnowledge.ts  

## 🎉 Summary

You now have:

✅ **Vector Database** - ChromaDB for semantic search  
✅ **RAG Service** - Context-aware reply generation  
✅ **Knowledge Base** - 16 pre-loaded product documents  
✅ **REST API** - `/api/rag/suggest-reply` endpoint  
✅ **OpenAI/Gemini** - Powerful LLM generation  
✅ **Auto-Loading** - Knowledge base loads on startup  

Start generating intelligent email replies! 🔮📧

---

*Stack: ChromaDB + OpenAI/Gemini + RAG Pattern*  
*Knowledge Base: 16 documents (expandable)*  
*Cost: ~$2-3/month for 1,000 replies (GPT-3.5)*

