import { EventEmitter } from 'events';
import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { EmailMessage } from './emailService.js';

/**
 * Email Classification Categories
 */
export enum EmailCategory {
  INTERESTED = 'Interested',
  MEETING_BOOKED = 'Meeting Booked',
  NOT_INTERESTED = 'Not Interested',
  SPAM = 'Spam',
  OUT_OF_OFFICE = 'Out of Office',
  UNKNOWN = 'Unknown',
}

/**
 * Classification Result
 */
export interface ClassificationResult {
  category: EmailCategory;
  confidence: number;
  reasoning?: string;
  timestamp: Date;
}

/**
 * AI Provider Type
 */
export type AIProvider = 'openai' | 'gemini';

/**
 * AIService - Classifies emails using AI
 * 
 * Features:
 * - Supports OpenAI and Gemini APIs
 * - Classifies emails into predefined categories
 * - Provides confidence scores
 * - Event-driven architecture
 * - Batch classification support
 */
export class AIService extends EventEmitter {
  private openai?: OpenAI;
  private gemini?: GoogleGenerativeAI;
  private provider: AIProvider;
  private isInitialized: boolean = false;
  private classificationCount: number = 0;

  constructor() {
    super();
    
    // Determine which provider to use based on environment variables
    if (process.env.OPENAI_API_KEY) {
      this.provider = 'openai';
    } else if (process.env.GEMINI_API_KEY) {
      this.provider = 'gemini';
    } else {
      this.provider = 'openai'; // Default to OpenAI
    }
  }

  /**
   * Initialize the AI service
   */
  async initialize(): Promise<void> {
    try {
      console.log(`🤖 Initializing AI Service (${this.provider})...`);

      if (this.provider === 'openai') {
        if (!process.env.OPENAI_API_KEY) {
          throw new Error('OPENAI_API_KEY not configured');
        }

        this.openai = new OpenAI({
          apiKey: process.env.OPENAI_API_KEY,
        });

        // Test the connection
        await this.testOpenAI();
      } else {
        if (!process.env.GEMINI_API_KEY) {
          throw new Error('GEMINI_API_KEY not configured');
        }

        this.gemini = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        
        // Test the connection
        await this.testGemini();
      }

      this.isInitialized = true;
      console.log(`✅ AI Service initialized with ${this.provider}\n`);
      this.emit('initialized', { provider: this.provider });

    } catch (error) {
      console.warn('⚠️  AI Service not available:', (error as Error).message);
      console.log('   Email classification will be skipped\n');
      this.isInitialized = false;
      this.emit('error', error);
    }
  }

  /**
   * Test OpenAI connection
   */
  private async testOpenAI(): Promise<void> {
    if (!this.openai) throw new Error('OpenAI not initialized');
    
    // Simple test to verify API key works
    await this.openai.models.list();
  }

  /**
   * Test Gemini connection
   */
  private async testGemini(): Promise<void> {
    if (!this.gemini) throw new Error('Gemini not initialized');
    
    // Simple test
    const modelName = process.env.GEMINI_MODEL || 'gemini-1.5-flash';
    const model = this.gemini.getGenerativeModel({ model: modelName });
    await model.generateContent('test');
  }

  /**
   * Classify an email
   */
  async classifyEmail(email: EmailMessage): Promise<ClassificationResult> {
    if (!this.isInitialized) {
      return {
        category: EmailCategory.UNKNOWN,
        confidence: 0,
        reasoning: 'AI Service not initialized',
        timestamp: new Date(),
      };
    }

    try {
      const result = this.provider === 'openai'
        ? await this.classifyWithOpenAI(email)
        : await this.classifyWithGemini(email);

      this.classificationCount++;
      this.emit('emailClassified', {
        email,
        classification: result,
      });

      return result;
    } catch (error) {
      console.error('Classification error:', error);
      this.emit('classificationError', { email, error });
      
      return {
        category: EmailCategory.UNKNOWN,
        confidence: 0,
        reasoning: `Error: ${(error as Error).message}`,
        timestamp: new Date(),
      };
    }
  }

  /**
   * Classify using OpenAI
   */
  private async classifyWithOpenAI(email: EmailMessage): Promise<ClassificationResult> {
    if (!this.openai) throw new Error('OpenAI not initialized');

    const prompt = this.buildClassificationPrompt(email);

    const completion = await this.openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: `You are an email classification assistant. Classify emails into one of these categories:
- Interested: Email shows interest in products/services, positive response
- Meeting Booked: Email confirms or proposes a meeting/call
- Not Interested: Email declines offer, not interested
- Spam: Promotional content, unsolicited marketing
- Out of Office: Automated out-of-office reply

Respond in JSON format: {"category": "Category Name", "confidence": 0-100, "reasoning": "brief explanation"}`,
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.3,
      max_tokens: 150,
      response_format: { type: 'json_object' },
    });

    const response = completion.choices[0].message.content;
    if (!response) throw new Error('No response from OpenAI');

    const parsed = JSON.parse(response);

    return {
      category: this.normalizeCategory(parsed.category),
      confidence: parsed.confidence / 100, // Convert to 0-1 range
      reasoning: parsed.reasoning,
      timestamp: new Date(),
    };
  }

  /**
   * Classify using Gemini
   */
  private async classifyWithGemini(email: EmailMessage): Promise<ClassificationResult> {
    if (!this.gemini) throw new Error('Gemini not initialized');

    const model = this.gemini.getGenerativeModel({
      model: process.env.GEMINI_MODEL || 'gemini-1.5-flash'
    });

    const prompt = `${this.buildClassificationPrompt(email)}

Classify this email into one of these categories:
- Interested: Email shows interest in products/services, positive response
- Meeting Booked: Email confirms or proposes a meeting/call
- Not Interested: Email declines offer, not interested
- Spam: Promotional content, unsolicited marketing
- Out of Office: Automated out-of-office reply

Respond in JSON format: {"category": "Category Name", "confidence": 0-100, "reasoning": "brief explanation"}`;

    const result = await model.generateContent(prompt);
    const response = result.response.text();

    // Extract JSON from response (Gemini might include markdown)
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('Invalid response format from Gemini');

    const parsed = JSON.parse(jsonMatch[0]);

    return {
      category: this.normalizeCategory(parsed.category),
      confidence: parsed.confidence / 100,
      reasoning: parsed.reasoning,
      timestamp: new Date(),
    };
  }

  /**
   * Build classification prompt from email
   */
  private buildClassificationPrompt(email: EmailMessage): string {
    const from = email.envelope.from[0];
    const subject = email.envelope.subject;
    
    // Create a simple text representation
    let prompt = `From: ${from?.name || ''} <${from?.address}>\n`;
    prompt += `Subject: ${subject}\n`;
    prompt += `Date: ${email.envelope.date.toISOString()}\n`;
    
    if (email.envelope.to && email.envelope.to.length > 0) {
      prompt += `To: ${email.envelope.to.map(t => t.address).join(', ')}\n`;
    }

    prompt += `\nFlags: ${Array.from(email.flags).join(', ')}\n`;
    
    // Add body preview if available (limited to avoid token limits)
    const bodyPreview = subject.substring(0, 500);
    prompt += `\nContent Preview:\n${bodyPreview}`;

    return prompt;
  }

  /**
   * Normalize category string to EmailCategory enum
   */
  private normalizeCategory(category: string): EmailCategory {
    const normalized = category.toLowerCase().trim();

    if (normalized.includes('interested') && !normalized.includes('not')) {
      return EmailCategory.INTERESTED;
    }
    if (normalized.includes('meeting') || normalized.includes('booked')) {
      return EmailCategory.MEETING_BOOKED;
    }
    if (normalized.includes('not interested') || normalized.includes('decline')) {
      return EmailCategory.NOT_INTERESTED;
    }
    if (normalized.includes('spam') || normalized.includes('promotional')) {
      return EmailCategory.SPAM;
    }
    if (normalized.includes('out of office') || normalized.includes('ooo') || normalized.includes('away')) {
      return EmailCategory.OUT_OF_OFFICE;
    }

    return EmailCategory.UNKNOWN;
  }

  /**
   * Classify multiple emails in batch
   */
  async classifyBatch(emails: EmailMessage[]): Promise<Map<number, ClassificationResult>> {
    const results = new Map<number, ClassificationResult>();

    console.log(`🤖 Classifying ${emails.length} emails...`);

    // Process in batches to avoid rate limits
    const batchSize = 5;
    for (let i = 0; i < emails.length; i += batchSize) {
      const batch = emails.slice(i, i + batchSize);
      
      const batchResults = await Promise.all(
        batch.map(email => this.classifyEmail(email))
      );

      batch.forEach((email, index) => {
        results.set(email.uid, batchResults[index]);
      });

      // Small delay to avoid rate limits
      if (i + batchSize < emails.length) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }

      console.log(`   Classified ${Math.min(i + batchSize, emails.length)}/${emails.length}`);
    }

    this.emit('batchClassified', {
      total: emails.length,
      results,
    });

    return results;
  }

  /**
   * Get classification statistics
   */
  getStatistics() {
    return {
      provider: this.provider,
      isInitialized: this.isInitialized,
      totalClassifications: this.classificationCount,
    };
  }

  /**
   * Check if service is initialized
   */
  isServiceInitialized(): boolean {
    return this.isInitialized;
  }

  /**
   * Get classification count
   */
  getClassificationCount(): number {
    return this.classificationCount;
  }

  /**
   * Get current provider
   */
  getProvider(): AIProvider {
    return this.provider;
  }

  /**
   * Manually classify email text (for testing)
   */
  async classifyText(
    subject: string,
    from: string,
    body?: string
  ): Promise<ClassificationResult> {
    if (!this.isInitialized) {
      return {
        category: EmailCategory.UNKNOWN,
        confidence: 0,
        reasoning: 'AI Service not initialized',
        timestamp: new Date(),
      };
    }

    // Create a minimal email object
    const mockEmail: EmailMessage = {
      uid: 0,
      accountId: 'test',
      accountName: 'Test',
      messageId: 'test',
      flags: new Set(),
      envelope: {
        date: new Date(),
        subject,
        from: [{ name: '', address: from }],
      },
      isRead: false,
      isAnswered: false,
      isFlagged: false,
      isDraft: false,
    };

    return this.classifyEmail(mockEmail);
  }
}

// Singleton instance
export const aiService = new AIService();

