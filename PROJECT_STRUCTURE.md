# 📁 Project Structure

Complete folder structure of the AI Email Management System.

## 🌳 Directory Tree

```
email-management-system/
├── 📁 backend/                       # Node.js + Express backend
│   ├── 📁 src/
│   │   ├── 📁 config/                # Configuration files
│   │   │   ├── elasticsearch.ts      # Elasticsearch client config
│   │   │   ├── imap.ts              # Legacy IMAP config
│   │   │   └── imapConfig.ts        # Multi-account IMAP config
│   │   │
│   │   ├── 📁 data/                  # Static data
│   │   │   └── productKnowledge.ts  # RAG knowledge base (16 docs)
│   │   │
│   │   ├── 📁 middleware/            # Express middleware
│   │   │   ├── errorHandler.ts      # Error handling & custom errors
│   │   │   ├── rateLimiter.ts       # Rate limiting configuration
│   │   │   └── security.ts          # Helmet, CORS, sanitization
│   │   │
│   │   ├── 📁 routes/                # API route handlers
│   │   │   ├── api.ts               # General API routes
│   │   │   ├── classify.ts          # AI classification routes
│   │   │   ├── email.ts             # IMAP email routes (legacy)
│   │   │   ├── emails.ts            # Simple email routes
│   │   │   ├── emailService.ts      # EmailService API routes
│   │   │   ├── health.ts            # Health check routes
│   │   │   ├── notifications.ts     # Notification routes
│   │   │   ├── rag.ts               # RAG reply routes
│   │   │   └── search.ts            # Elasticsearch search routes
│   │   │
│   │   ├── 📁 services/              # Business logic services
│   │   │   ├── aiService.ts         # AI classification (OpenAI/Gemini)
│   │   │   ├── elasticsearchService.ts  # Email indexing & search
│   │   │   ├── emailService.ts      # Main email service (IMAP)
│   │   │   ├── imapManager.ts       # Multi-account IMAP manager
│   │   │   ├── imapService.ts       # Single account IMAP service
│   │   │   ├── notificationService.ts  # Slack & webhook notifications
│   │   │   └── ragService.ts        # RAG reply suggestions
│   │   │
│   │   ├── 📁 utils/                 # Utility functions
│   │   │   └── logger.ts            # Winston logger configuration
│   │   │
│   │   ├── 📁 examples/              # Usage examples
│   │   │   ├── emailServiceExample.ts
│   │   │   └── ragExample.ts
│   │   │
│   │   └── index.ts                 # Main server entry point
│   │
│   ├── 📁 logs/                      # Log files (auto-created)
│   │   ├── application-*.log
│   │   ├── error-*.log
│   │   ├── combined-*.log
│   │   ├── exceptions.log
│   │   └── rejections.log
│   │
│   ├── .env.example                 # Environment variables template
│   ├── .eslintrc.json              # ESLint configuration
│   ├── nodemon.json                # Nodemon configuration
│   ├── package.json                # Dependencies & scripts
│   ├── tsconfig.json               # TypeScript configuration
│   ├── AI_SETUP.md                 # AI classification setup
│   ├── EMAIL_SERVICE_GUIDE.md      # EmailService documentation
│   ├── IMAP_GUIDE.md               # IMAP setup guide
│   ├── QUICK_START.md              # Quick start guide
│   ├── README.md                   # Backend README
│   └── SETUP.md                    # Setup documentation
│
├── 📁 frontend/                     # React + Vite frontend
│   ├── 📁 public/                   # Static assets
│   │   └── vite.svg
│   │
│   ├── 📁 src/
│   │   ├── 📁 components/           # React components
│   │   │   └── 📁 ui/               # shadcn/ui components
│   │   │       ├── badge.tsx
│   │   │       ├── button.tsx
│   │   │       ├── card.tsx
│   │   │       ├── input.tsx
│   │   │       └── select.tsx
│   │   │
│   │   ├── 📁 lib/                  # Utility libraries
│   │   │   ├── api.ts               # Axios API wrappers
│   │   │   └── utils.ts             # Utility functions
│   │   │
│   │   ├── 📁 pages/                # Page components
│   │   │   ├── Dashboard.tsx        # Dashboard page
│   │   │   ├── EmailDetail.tsx      # Email detail page
│   │   │   └── EmailList.tsx        # Email list page
│   │   │
│   │   ├── App.tsx                  # Main App component
│   │   ├── index.css                # Global styles (Tailwind)
│   │   ├── main.tsx                 # React entry point
│   │   └── vite-env.d.ts            # Vite type definitions
│   │
│   ├── .eslintrc.json              # ESLint configuration
│   ├── components.json             # shadcn/ui configuration
│   ├── index.html                  # HTML template
│   ├── package.json                # Dependencies & scripts
│   ├── postcss.config.js           # PostCSS configuration
│   ├── tailwind.config.js          # Tailwind CSS configuration
│   ├── tsconfig.json               # TypeScript configuration
│   ├── tsconfig.node.json          # Node TypeScript configuration
│   └── vite.config.ts              # Vite configuration
│
├── 📁 logs/                         # Application logs (optional)
│
├── .dockerignore                   # Docker ignore patterns
├── .gitignore                      # Git ignore patterns
├── .prettierignore                 # Prettier ignore patterns
├── .prettierrc                     # Prettier configuration
├── docker-compose.yml              # Docker services definition
├── ecosystem.config.js             # PM2 configuration (production)
├── package.json                    # Root package.json (monorepo)
├── pnpm-workspace.yaml             # pnpm workspace configuration
│
├── 📚 Documentation/                # All documentation files
│   ├── README.md                   # Main README
│   ├── README_GITHUB.md            # GitHub-ready README
│   ├── FEATURES_SUMMARY.md         # Complete features list
│   ├── PROJECT_STRUCTURE.md        # This file
│   ├── DEPLOYMENT.md               # Production deployment guide
│   ├── QUICK_SETUP.md              # Quick setup (5 minutes)
│   ├── QUICK_RAG_START.md          # RAG quick start
│   ├── START_COMMANDS.md           # All start commands
│   ├── FULL_SYSTEM_START.md        # Full system startup & testing
│   ├── COMPLETE_SYSTEM_SUMMARY.md  # Complete system overview
│   ├── AI_CLASSIFICATION_GUIDE.md  # AI classification guide
│   ├── SLACK_WEBHOOK_GUIDE.md      # Notifications guide
│   ├── RAG_REPLY_GUIDE.md          # RAG implementation guide
│   ├── RAG_COMPLETE_SUMMARY.md     # RAG feature summary
│   ├── ELASTICSEARCH_GUIDE.md      # Elasticsearch setup & usage
│   ├── FRONTEND_SETUP_GUIDE.md     # Frontend setup guide
│   ├── FRONTEND_COMPLETE_SUMMARY.md
│   ├── FRONTEND_PAGES_GUIDE.md
│   ├── EMAILS_API_GUIDE.md         # Simple email API guide
│   ├── POSTMAN_COLLECTION.json     # Postman test collection
│   └── LICENSE                     # MIT License
│
└── 📊 Statistics
    ├── Total Files: 100+
    ├── Lines of Code: 15,000+
    ├── Documentation: 10,000+ lines
    └── API Endpoints: 30+
```

## 📋 Key Files Explanation

### Backend Core Files

| File | Purpose | Lines |
|------|---------|-------|
| `backend/src/index.ts` | Main server entry point, service initialization | 275 |
| `backend/src/services/emailService.ts` | Core email management (IMAP, IDLE mode) | 800+ |
| `backend/src/services/elasticsearchService.ts` | Email indexing & search | 700+ |
| `backend/src/services/ragService.ts` | RAG reply suggestions | 426 |
| `backend/src/services/aiService.ts` | AI email classification | 350+ |
| `backend/src/services/notificationService.ts` | Slack & webhook notifications | 431 |
| `backend/src/utils/logger.ts` | Winston logging configuration | 200+ |
| `backend/src/middleware/errorHandler.ts` | Error handling & custom errors | 300+ |

### Frontend Core Files

| File | Purpose | Lines |
|------|---------|-------|
| `frontend/src/App.tsx` | Main app with routing | 200+ |
| `frontend/src/pages/EmailList.tsx` | Email list with pagination | 300+ |
| `frontend/src/pages/EmailDetail.tsx` | Email detail view | 250+ |
| `frontend/src/pages/Dashboard.tsx` | Dashboard with stats | 300+ |
| `frontend/src/lib/api.ts` | Axios API wrappers | 200+ |

### Configuration Files

| File | Purpose |
|------|---------|
| `docker-compose.yml` | Docker services (Elasticsearch, ChromaDB, Kibana) |
| `.env.example` | Environment variables template |
| `pnpm-workspace.yaml` | pnpm monorepo configuration |
| `ecosystem.config.js` | PM2 production configuration |
| `components.json` | shadcn/ui configuration |
| `tailwind.config.js` | Tailwind CSS configuration |

### Documentation Files (15+)

| File | Purpose | Lines |
|------|---------|-------|
| `README.md` | Main project README | 500+ |
| `README_GITHUB.md` | GitHub leaderboard README | 1000+ |
| `DEPLOYMENT.md` | Production deployment guide | 800+ |
| `FEATURES_SUMMARY.md` | Complete features list | 400+ |
| `FULL_SYSTEM_START.md` | Startup & testing guide | 1500+ |
| `RAG_REPLY_GUIDE.md` | RAG implementation guide | 800+ |
| `AI_CLASSIFICATION_GUIDE.md` | AI classification guide | 600+ |
| `ELASTICSEARCH_GUIDE.md` | Search setup & usage | 500+ |

## 📊 File Statistics

### Backend
- **Total Files**: 50+
- **TypeScript Files**: 30+
- **Configuration Files**: 10+
- **Lines of Code**: 10,000+

### Frontend
- **Total Files**: 25+
- **TypeScript/TSX Files**: 15+
- **Component Files**: 10+
- **Lines of Code**: 3,000+

### Documentation
- **Total Files**: 20+
- **Markdown Files**: 18+
- **JSON Files**: 2
- **Lines of Documentation**: 10,000+

## 🎯 Module Organization

### Backend Service Layer

```
services/
├── emailService.ts       # Email management (primary)
├── aiService.ts          # AI classification
├── ragService.ts         # RAG replies
├── elasticsearchService.ts # Search & indexing
├── notificationService.ts  # Slack & webhooks
├── imapManager.ts        # Multi-account IMAP (legacy)
└── imapService.ts        # Single account IMAP (legacy)
```

### Backend Route Layer

```
routes/
├── health.ts             # Health checks
├── api.ts                # General API
├── emailService.ts       # EmailService API (primary)
├── classify.ts           # AI classification API
├── rag.ts                # RAG API
├── search.ts             # Elasticsearch API
├── notifications.ts      # Notification API
├── email.ts              # Legacy IMAP API
└── emails.ts             # Simple email API
```

### Backend Middleware Layer

```
middleware/
├── errorHandler.ts       # Error handling
├── rateLimiter.ts        # Rate limiting
└── security.ts           # Security headers
```

### Frontend Component Structure

```
src/
├── pages/
│   ├── Dashboard.tsx     # Main dashboard
│   ├── EmailList.tsx     # Email list with filters
│   └── EmailDetail.tsx   # Email detail view
│
├── components/ui/
│   ├── badge.tsx         # Status badges
│   ├── button.tsx        # Buttons
│   ├── card.tsx          # Cards
│   ├── input.tsx         # Input fields
│   └── select.tsx        # Select dropdowns
│
└── lib/
    ├── api.ts            # API wrappers
    └── utils.ts          # Utilities
```

## 🗂️ Data Flow

```
1. User Action (Frontend)
   ↓
2. API Call (Axios)
   ↓
3. Express Routes
   ↓
4. Middleware (logging, rate limit, auth)
   ↓
5. Service Layer (business logic)
   ↓
6. External Services (IMAP, AI, Elasticsearch)
   ↓
7. Response (JSON)
   ↓
8. Frontend Update (React state)
```

## 📦 Package Dependencies

### Backend Main Dependencies
- express: Web framework
- typescript: Type safety
- winston: Logging
- imapflow: IMAP client
- @elastic/elasticsearch: Search
- chromadb: Vector database
- openai: AI classification
- @google/generative-ai: Gemini AI
- @slack/web-api: Notifications
- helmet: Security
- express-rate-limit: Rate limiting

### Frontend Main Dependencies
- react: UI framework
- vite: Build tool
- tailwindcss: Styling
- @radix-ui/*: UI primitives
- react-router-dom: Routing
- axios: HTTP client
- lucide-react: Icons

## 🔗 Integration Points

1. **IMAP Servers** ← `emailService.ts`
2. **OpenAI API** ← `aiService.ts`
3. **Google Gemini** ← `aiService.ts`
4. **Elasticsearch** ← `elasticsearchService.ts`
5. **ChromaDB** ← `ragService.ts`
6. **Slack API** ← `notificationService.ts`
7. **Webhooks** ← `notificationService.ts`

## 🎨 Design Patterns Used

- **Singleton Pattern**: Service instances
- **Observer Pattern**: EventEmitter for real-time updates
- **Factory Pattern**: Error class creation
- **Middleware Pattern**: Express middleware chain
- **Repository Pattern**: Service layer abstraction
- **Adapter Pattern**: AI service abstraction (OpenAI/Gemini)

## 🏗️ Scalability Considerations

- **Horizontal**: Add more servers behind load balancer
- **Vertical**: Increase server resources
- **Database**: Elasticsearch clusters
- **Caching**: Redis for frequent queries
- **Queue**: Bull for background jobs
- **Monitoring**: Prometheus + Grafana

---

**Total Project Size**: ~15,000 lines of code + 10,000 lines of documentation

**Ready for**: Development, Testing, Staging, Production 🚀

