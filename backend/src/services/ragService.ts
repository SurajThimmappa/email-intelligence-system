import { EventEmitter } from 'events';
import { ChromaClient, Collection } from 'chromadb';
import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';

/**
 * RAG Service Configuration
 */
interface RAGConfig {
  useOpenAI: boolean;
  openaiKey?: string;
  geminiKey?: string;
  chromaUrl?: string;
  collectionName: string;
}

/**
 * Product/Agenda Document
 */
interface ProductDocument {
  id: string;
  content: string;
  metadata: {
    type: 'product' | 'agenda' | 'faq' | 'feature';
    category?: string;
    title?: string;
  };
}

/**
 * Reply Suggestion Result
 */
interface ReplySuggestion {
  suggestedReply: string;
  confidence: number;
  retrievedContext: string[];
  reasoning: string;
}

/**
 * RAGService - Retrieval Augmented Generation for Email Replies
 * 
 * Features:
 * - ChromaDB vector database for embeddings
 * - OpenAI/Gemini for embeddings and generation
 * - Product/agenda knowledge base
 * - Context-aware reply suggestions
 * - Semantic search
 */
export class RAGService extends EventEmitter {
  private config: RAGConfig;
  private chromaClient?: ChromaClient;
  private collection?: Collection;
  private openai?: OpenAI;
  private gemini?: GoogleGenerativeAI;
  private isInitialized: boolean = false;
  private documentCount: number = 0;

  constructor() {
    super();

    this.config = {
      useOpenAI: !!process.env.OPENAI_API_KEY,
      openaiKey: process.env.OPENAI_API_KEY,
      geminiKey: process.env.GEMINI_API_KEY,
      chromaUrl: process.env.CHROMA_URL || 'http://localhost:8000',
      collectionName: 'email_knowledge_base',
    };
  }

  /**
   * Initialize RAG service
   */
  async initialize(): Promise<void> {
    try {
      console.log('🔮 Initializing RAG Service...');

      // Initialize ChromaDB
      this.chromaClient = new ChromaClient({
        path: this.config.chromaUrl,
      });

      // Create or get collection
      try {
        this.collection = await this.chromaClient.getOrCreateCollection({
          name: this.config.collectionName,
          metadata: { 'hnsw:space': 'cosine' },
        });
        console.log(`✅ ChromaDB collection: ${this.config.collectionName}`);
      } catch (error) {
        console.error('❌ ChromaDB connection failed. Make sure ChromaDB is running.');
        console.log('   Run: docker run -p 8000:8000 chromadb/chroma');
        throw error;
      }

      // Initialize AI service for embeddings
      if (this.config.useOpenAI && this.config.openaiKey) {
        this.openai = new OpenAI({ apiKey: this.config.openaiKey });
        console.log('✅ Using OpenAI for embeddings and generation');
      } else if (this.config.geminiKey) {
        this.gemini = new GoogleGenerativeAI(this.config.geminiKey);
        console.log('✅ Using Gemini for generation');
      } else {
        throw new Error('No AI service configured. Set OPENAI_API_KEY or GEMINI_API_KEY');
      }

      // Get document count
      const count = await this.collection.count();
      this.documentCount = count;

      this.isInitialized = true;
      console.log(`✅ RAG Service initialized (${count} documents in knowledge base)\n`);
      
      this.emit('initialized', { documentCount: count });
    } catch (error) {
      console.error('❌ RAG Service initialization failed:', error);
      this.isInitialized = false;
      this.emit('error', error);
      throw error;
    }
  }

  /**
   * Add documents to knowledge base
   */
  async addDocuments(documents: ProductDocument[]): Promise<number> {
    if (!this.isInitialized || !this.collection) {
      throw new Error('RAG Service not initialized');
    }

    try {
      console.log(`📚 Adding ${documents.length} documents to knowledge base...`);

      // Prepare data for ChromaDB
      const ids = documents.map((doc) => doc.id);
      const contents = documents.map((doc) => doc.content);
      const metadatas = documents.map((doc) => doc.metadata);

      // Generate embeddings if using OpenAI
      let embeddings: number[][] | undefined;
      if (this.openai) {
        embeddings = await this.generateEmbeddings(contents);
      }

      // Add to ChromaDB
      await this.collection.add({
        ids,
        documents: contents,
        metadatas,
        embeddings,
      });

      this.documentCount += documents.length;

      console.log(`✅ Added ${documents.length} documents to knowledge base`);
      this.emit('documentsAdded', { count: documents.length });

      return documents.length;
    } catch (error) {
      console.error('Error adding documents:', error);
      throw error;
    }
  }

  /**
   * Generate embeddings using OpenAI
   */
  private async generateEmbeddings(texts: string[]): Promise<number[][]> {
    if (!this.openai) {
      throw new Error('OpenAI not configured');
    }

    const embeddings: number[][] = [];

    // Process in batches to avoid rate limits
    const batchSize = 10;
    for (let i = 0; i < texts.length; i += batchSize) {
      const batch = texts.slice(i, i + batchSize);
      
      const response = await this.openai.embeddings.create({
        model: 'text-embedding-ada-002',
        input: batch,
      });

      embeddings.push(...response.data.map((item) => item.embedding));

      // Small delay to avoid rate limits
      if (i + batchSize < texts.length) {
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
    }

    return embeddings;
  }

  /**
   * Suggest reply for an email
   */
  async suggestReply(
    emailSubject: string,
    emailBody: string,
    emailFrom: string
  ): Promise<ReplySuggestion> {
    if (!this.isInitialized || !this.collection) {
      throw new Error('RAG Service not initialized');
    }

    try {
      console.log(`🔮 Generating reply suggestion for: ${emailSubject}`);

      // Create query from email content
      const query = `${emailSubject}\n\n${emailBody}`;

      // Search for relevant context
      const queryEmbedding = this.openai
        ? (await this.generateEmbeddings([query]))[0]
        : undefined;

      const results = await this.collection.query(
        queryEmbedding
          ? {
              queryEmbeddings: [queryEmbedding],
              nResults: 5,
            }
          : {
              queryTexts: [query],
              nResults: 5,
            }
      );

      // Extract retrieved context
      const retrievedContext = (results.documents[0] || []).filter((doc): doc is string => doc !== null);
      const contextMetadata = results.metadatas[0] || [];

      // Generate reply using LLM with retrieved context
      const suggestion = await this.generateReplyWithContext(
        emailSubject,
        emailBody,
        emailFrom,
        retrievedContext,
        contextMetadata
      );

      this.emit('replySuggested', {
        subject: emailSubject,
        contextsUsed: retrievedContext.length,
      });

      return suggestion;
    } catch (error) {
      console.error('Error suggesting reply:', error);
      this.emit('suggestionError', { error });
      throw error;
    }
  }

  /**
   * Generate reply with retrieved context
   */
  private async generateReplyWithContext(
    subject: string,
    body: string,
    from: string,
    contexts: string[],
    metadata: any[]
  ): Promise<ReplySuggestion> {
    const contextText = contexts
      .map((ctx, i) => {
        const meta = metadata[i] || {};
        return `[${meta.type || 'info'}] ${ctx}`;
      })
      .join('\n\n');

    const prompt = `You are an email assistant helping craft professional replies.

INCOMING EMAIL:
From: ${from}
Subject: ${subject}

${body}

RETRIEVED COMPANY CONTEXT:
${contextText || 'No specific context found'}

TASK:
Generate a professional, helpful reply to this email. Use the retrieved context to provide accurate information about our products/services. Be friendly, concise, and address the sender's needs.

If the email shows interest, encourage next steps (demo, call, meeting).
If asking about features, reference the context provided.
If it's a general inquiry, provide helpful information.

RESPONSE FORMAT:
Reply: [Your suggested email reply]
Reasoning: [Brief explanation of your approach]
Confidence: [0-100, how confident you are this is appropriate]`;

    if (this.openai) {
      return this.generateWithOpenAI(prompt, contexts);
    } else if (this.gemini) {
      return this.generateWithGemini(prompt, contexts);
    } else {
      throw new Error('No LLM configured');
    }
  }

  /**
   * Generate using OpenAI
   */
  private async generateWithOpenAI(
    prompt: string,
    contexts: string[]
  ): Promise<ReplySuggestion> {
    if (!this.openai) throw new Error('OpenAI not configured');

    const completion = await this.openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 500,
    });

    const response = completion.choices[0].message.content || '';

    // Parse response
    const replyMatch = response.match(/Reply:\s*(.+?)(?=Reasoning:|Confidence:|$)/s);
    const reasoningMatch = response.match(/Reasoning:\s*(.+?)(?=Confidence:|$)/s);
    const confidenceMatch = response.match(/Confidence:\s*(\d+)/);

    return {
      suggestedReply: replyMatch?.[1]?.trim() || response,
      confidence: confidenceMatch ? parseInt(confidenceMatch[1]) / 100 : 0.8,
      retrievedContext: contexts,
      reasoning: reasoningMatch?.[1]?.trim() || 'Generated based on available context',
    };
  }

  /**
   * Generate using Gemini
   */
  private async generateWithGemini(
    prompt: string,
    contexts: string[]
  ): Promise<ReplySuggestion> {
    if (!this.gemini) throw new Error('Gemini not configured');

    const model = this.gemini.getGenerativeModel({
      model: process.env.GEMINI_MODEL || 'gemini-1.5-flash',
    });

    const result = await model.generateContent(prompt);
    const response = result.response.text();

    // Parse response
    const replyMatch = response.match(/Reply:\s*(.+?)(?=Reasoning:|Confidence:|$)/s);
    const reasoningMatch = response.match(/Reasoning:\s*(.+?)(?=Confidence:|$)/s);
    const confidenceMatch = response.match(/Confidence:\s*(\d+)/);

    return {
      suggestedReply: replyMatch?.[1]?.trim() || response,
      confidence: confidenceMatch ? parseInt(confidenceMatch[1]) / 100 : 0.8,
      retrievedContext: contexts,
      reasoning: reasoningMatch?.[1]?.trim() || 'Generated based on available context',
    };
  }

  /**
   * Search knowledge base
   */
  async searchKnowledgeBase(query: string, limit: number = 5): Promise<any[]> {
    if (!this.isInitialized || !this.collection) {
      throw new Error('RAG Service not initialized');
    }

    const queryEmbedding = this.openai
      ? (await this.generateEmbeddings([query]))[0]
      : undefined;

    const results = await this.collection.query(
      queryEmbedding
        ? {
            queryEmbeddings: [queryEmbedding],
            nResults: limit,
          }
        : {
            queryTexts: [query],
            nResults: limit,
          }
    );

    return results.documents[0]?.map((doc, i) => ({
      content: doc,
      metadata: results.metadatas[0]?.[i],
      distance: results.distances?.[0]?.[i],
    })) || [];
  }

  /**
   * Get statistics
   */
  getStatistics() {
    return {
      isInitialized: this.isInitialized,
      documentCount: this.documentCount,
      useOpenAI: this.config.useOpenAI,
      collectionName: this.config.collectionName,
    };
  }

  /**
   * Clear knowledge base
   */
  async clearKnowledgeBase(): Promise<void> {
    if (!this.chromaClient || !this.collection) {
      throw new Error('RAG Service not initialized');
    }

    await this.chromaClient.deleteCollection({ name: this.config.collectionName });
    this.collection = await this.chromaClient.createCollection({
      name: this.config.collectionName,
      metadata: { 'hnsw:space': 'cosine' },
    });

    this.documentCount = 0;
    console.log('✅ Knowledge base cleared');
  }

  /**
   * Check if service is initialized
   */
  isServiceInitialized(): boolean {
    return this.isInitialized;
  }
}

// Singleton instance
export const ragService = new RAGService();

