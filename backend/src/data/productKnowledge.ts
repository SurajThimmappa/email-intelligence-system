/**
 * Product and Outreach Agenda Knowledge Base
 * This data will be stored as embeddings in the vector database
 */

export const productKnowledge = [
  // Products
  {
    id: 'product-email-manager',
    content: `Our Email Management System is an AI-powered platform that helps businesses manage multiple email accounts efficiently. 
    Key features include:
    - Multi-account IMAP support (Gmail, Outlook, etc.)
    - Real-time email monitoring with IDLE mode
    - Automatic fetching of last 30 days of emails
    - Full-text search powered by Elasticsearch
    - Advanced filtering by folder, account, and date
    
    Perfect for sales teams, support teams, and anyone managing multiple inboxes.`,
    metadata: {
      type: 'product' as const,
      category: 'email-management',
      title: 'Email Management System',
    },
  },
  {
    id: 'product-ai-classification',
    content: `AI Email Classification automatically categorizes incoming emails using GPT-3.5, GPT-4, or Google Gemini.
    
    Categories include:
    - Interested: Positive responses showing interest in your products/services
    - Meeting Booked: Confirmations or proposals for meetings/calls
    - Not Interested: Polite declines or rejections
    - Spam: Promotional content or unsolicited emails
    - Out of Office: Automated away messages
    
    Each classification includes a confidence score (0-100%) and AI reasoning.
    Typical accuracy: 85-95% depending on email clarity.
    Cost: ~$0.50 per 1,000 emails with GPT-3.5-turbo.`,
    metadata: {
      type: 'product' as const,
      category: 'ai-features',
      title: 'AI Email Classification',
    },
  },
  {
    id: 'product-notifications',
    content: `Smart Notifications system sends real-time alerts when important emails arrive.
    
    Features:
    - Slack integration: Rich messages to team channels
    - Webhook support: POST data to any endpoint
    - Auto-trigger: Notifications sent when emails are classified as "Interested"
    - Customizable: Choose Slack, webhooks, or both
    
    Integration options:
    - Slack (requires Bot Token)
    - Zapier webhooks
    - Make.com webhooks
    - Custom API endpoints
    - CRM systems (Salesforce, HubSpot, etc.)
    
    Perfect for sales teams to never miss hot leads.`,
    metadata: {
      type: 'product' as const,
      category: 'notifications',
      title: 'Smart Notifications',
    },
  },
  {
    id: 'product-search',
    content: `Elasticsearch-powered search enables lightning-fast email discovery across years of correspondence.
    
    Search capabilities:
    - Full-text search across subject, body, sender, recipients
    - Filter by account, folder, date range, read status
    - Search by AI category (Interested, Meetings, etc.)
    - Boolean operators (AND, OR, NOT)
    - Phrase matching with quotes
    - Field-specific search (from:, to:, subject:)
    
    Performance: Search millions of emails in milliseconds.
    Automatically indexes new emails in real-time.`,
    metadata: {
      type: 'product' as const,
      category: 'search',
      title: 'Elasticsearch Search',
    },
  },

  // Features
  {
    id: 'feature-rag-replies',
    content: `RAG (Retrieval Augmented Generation) Reply Suggestions use AI to suggest context-aware email responses.
    
    How it works:
    1. Incoming email is analyzed
    2. Relevant product/company information is retrieved from vector database
    3. AI generates a personalized reply using retrieved context
    4. Includes confidence score and reasoning
    
    Benefits:
    - Faster response times
    - Consistent messaging
    - Accurate product information
    - Context-aware suggestions
    - Saves time for sales/support teams`,
    metadata: {
      type: 'feature' as const,
      category: 'ai-features',
      title: 'RAG Reply Suggestions',
    },
  },
  {
    id: 'feature-multi-account',
    content: `Multi-Account Email Management allows connecting unlimited email accounts from different providers.
    
    Supported providers:
    - Gmail (with App Passwords)
    - Outlook/Office 365
    - Yahoo Mail
    - Any IMAP-compatible email service
    
    Features per account:
    - Individual configuration
    - Separate folder structures
    - Account-specific filters
    - Independent monitoring
    - Real-time synchronization
    
    Perfect for managing personal and business emails in one place.`,
    metadata: {
      type: 'feature' as const,
      category: 'email-management',
      title: 'Multi-Account Support',
    },
  },

  // Pricing & Plans
  {
    id: 'pricing-overview',
    content: `Pricing Overview:
    
    Core Email Management: Free (self-hosted)
    - Unlimited email accounts
    - Real-time monitoring
    - Search and filters
    
    AI Classification: Usage-based
    - OpenAI GPT-3.5: ~$0.50 per 1,000 emails
    - OpenAI GPT-4: ~$15 per 1,000 emails
    - Google Gemini: Free tier available
    
    Notifications:
    - Slack: Free plan available
    - Webhooks: Free (your infrastructure)
    
    Hosting (optional):
    - Backend: $5-20/month
    - Elasticsearch: $15-50/month (or free with Docker)
    
    Total typical monthly cost: $10-30 for small teams`,
    metadata: {
      type: 'product' as const,
      category: 'pricing',
      title: 'Pricing',
    },
  },

  // Use Cases
  {
    id: 'usecase-sales',
    content: `Sales Team Use Case:
    
    Challenges solved:
    - Missing interested leads in crowded inbox
    - Slow response times
    - Inconsistent follow-ups
    - Manual email categorization
    
    How our system helps:
    - Auto-identify interested prospects (AI Classification)
    - Instant Slack alerts for hot leads
    - Quick search to find conversation history
    - Suggested replies with product context
    - Track meeting confirmations automatically
    
    Results:
    - 50% faster response times
    - 30% more leads captured
    - 100% of interested emails actioned
    - Consistent messaging across team`,
    metadata: {
      type: 'agenda' as const,
      category: 'use-cases',
      title: 'Sales Team Use Case',
    },
  },
  {
    id: 'usecase-support',
    content: `Customer Support Use Case:
    
    Challenges solved:
    - Multiple support inboxes
    - Prioritizing urgent requests
    - Finding previous conversations
    - Out-of-office confusion
    
    How our system helps:
    - Unified inbox for all support accounts
    - Auto-categorize by urgency/type
    - Search past interactions instantly
    - Filter out OOO auto-replies
    - Suggested responses with knowledge base context
    
    Results:
    - 40% reduction in response time
    - Better issue tracking
    - Improved customer satisfaction
    - Less time searching, more time solving`,
    metadata: {
      type: 'agenda' as const,
      category: 'use-cases',
      title: 'Support Team Use Case',
    },
  },

  // FAQs
  {
    id: 'faq-setup-time',
    content: `Q: How long does setup take?
    
    A: Initial setup takes about 15-30 minutes:
    - 5 minutes: Install dependencies
    - 5 minutes: Configure email accounts (get app passwords)
    - 5 minutes: Set up AI API key (OpenAI or Gemini)
    - 5 minutes: Configure notifications (optional)
    - 10 minutes: Start services and test
    
    We provide step-by-step guides for each component.`,
    metadata: {
      type: 'faq' as const,
      category: 'setup',
      title: 'Setup Time',
    },
  },
  {
    id: 'faq-security',
    content: `Q: Is my email data secure?
    
    A: Security features:
    - Self-hosted: All data stays on your infrastructure
    - No data sharing: Emails never sent to third parties
    - Encrypted connections: IMAP over TLS/SSL
    - API keys: Stored in environment variables, never committed
    - Local processing: Classification happens on your server
    
    AI API calls: Only email text is sent to OpenAI/Gemini for classification.
    Elasticsearch: Runs locally in Docker by default.
    
    We follow security best practices and recommend regular key rotation.`,
    metadata: {
      type: 'faq' as const,
      category: 'security',
      title: 'Security & Privacy',
    },
  },
  {
    id: 'faq-integrations',
    content: `Q: What integrations are available?
    
    A: Current integrations:
    - Email: Gmail, Outlook, any IMAP provider
    - AI: OpenAI (GPT-3.5, GPT-4), Google Gemini
    - Notifications: Slack, Webhooks
    - Search: Elasticsearch
    - Automation: Zapier, Make.com via webhooks
    
    Coming soon:
    - Microsoft Teams notifications
    - CRM integrations (Salesforce, HubSpot)
    - Calendar sync for meetings
    - Mobile apps (iOS, Android)
    
    Custom integrations available via REST API.`,
    metadata: {
      type: 'faq' as const,
      category: 'integrations',
      title: 'Integrations',
    },
  },

  // Outreach Agenda
  {
    id: 'agenda-demo',
    content: `Product Demo Agenda (30 minutes):
    
    1. Introduction (5 min)
       - Your current email challenges
       - Your team size and workflow
    
    2. Live Demo (15 min)
       - Multi-account email management
       - AI classification in action
       - Real-time search capabilities
       - Notification alerts
       - Reply suggestions with RAG
    
    3. Q&A (5 min)
       - Technical questions
       - Integration possibilities
       - Customization options
    
    4. Next Steps (5 min)
       - Trial setup
       - Pricing discussion
       - Implementation timeline
    
    We'll customize the demo to your specific use case.`,
    metadata: {
      type: 'agenda' as const,
      category: 'demo',
      title: 'Product Demo Agenda',
    },
  },
  {
    id: 'agenda-trial',
    content: `Free Trial Details:
    
    What's included:
    - 30-day full access
    - Up to 5 email accounts
    - Up to 10,000 emails processed
    - AI classification (1,000 emails free)
    - Full documentation and support
    - One-on-one onboarding call
    
    Trial process:
    1. Sign up and receive setup guide
    2. Configure your email accounts
    3. Add team members
    4. Test with real emails
    5. Schedule check-in call at day 15
    
    No credit card required.
    Convert to paid plan anytime.`,
    metadata: {
      type: 'agenda' as const,
      category: 'trial',
      title: 'Free Trial',
    },
  },

  // Company Info
  {
    id: 'company-support',
    content: `Customer Support:
    
    Support channels:
    - Email: support@emailmanager.com
    - Response time: Within 24 hours
    - Documentation: Comprehensive guides available
    - Community: Discord server for users
    
    For enterprise customers:
    - Dedicated Slack channel
    - Priority support (4-hour response)
    - Custom integration assistance
    - Quarterly strategy reviews
    
    We're committed to your success!`,
    metadata: {
      type: 'product' as const,
      category: 'support',
      title: 'Customer Support',
    },
  },
];

