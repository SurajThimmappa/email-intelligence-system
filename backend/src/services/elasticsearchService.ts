// COMPLETE ElasticsearchService implementation with classification support
// Copy this to backend/src/services/elasticsearchService.ts

import { Client } from '@elastic/elasticsearch';
import { EventEmitter } from 'events';
import { EmailMessage } from './emailService.js';

/**
 * Email Classification
 */
export interface EmailClassification {
  category: string;
  confidence: number;
  reasoning?: string;
  classifiedAt: Date;
}

/**
 * Indexed Email Document Interface
 */
export interface IndexedEmail {
  uid: number;
  accountId: string;
  accountName: string;
  folder: string;
  messageId?: string;
  subject: string;
  sender: {
    name: string;
    address: string;
  };
  recipients: Array<{
    name: string;
    address: string;
  }>;
  cc?: Array<{
    name: string;
    address: string;
  }>;
  date: Date;
  internalDate?: Date;
  body?: string;
  bodyPreview?: string;
  size?: number;
  flags: string[];
  isRead: boolean;
  isAnswered: boolean;
  isFlagged: boolean;
  isDraft: boolean;
  hasAttachments: boolean;
  classification?: EmailClassification;
  indexedAt: Date;
}

/**
 * Search Query Interface
 */
export interface EmailSearchQuery {
  query?: string;
  accountId?: string;
  accountName?: string;
  folder?: string;
  from?: string;
  to?: string;
  subject?: string;
  startDate?: Date;
  endDate?: Date;
  isRead?: boolean;
  isFlagged?: boolean;
  hasAttachments?: boolean;
  category?: string;
  limit?: number;
  offset?: number;
}

/**
 * Search Result Interface
 */
export interface SearchResult {
  total: number;
  hits: IndexedEmail[];
  took: number;
  maxScore?: number;
}

/**
 * ElasticsearchService - Indexes and searches emails
 */
export class ElasticsearchService extends EventEmitter {
  private client: Client;
  private readonly indexName = 'emails';
  private isConnected: boolean = false;
  private indexedCount: number = 0;

  constructor() {
    super();
    
    const esNode = process.env.ELASTICSEARCH_NODE || 'http://localhost:9200';
    
    this.client = new Client({
      node: esNode,
      auth: process.env.ELASTICSEARCH_USERNAME && process.env.ELASTICSEARCH_PASSWORD
        ? {
            username: process.env.ELASTICSEARCH_USERNAME,
            password: process.env.ELASTICSEARCH_PASSWORD,
          }
        : undefined,
    });
  }

  /**
   * Initialize connection and create index
   */
  async initialize(): Promise<void> {
    try {
      console.log('🔍 Connecting to Elasticsearch...');
      
      const health = await this.client.cluster.health();
      this.isConnected = true;
      
      console.log(`✅ Elasticsearch connected: ${health.cluster_name}`);
      console.log(`   Status: ${health.status}`);
      console.log(`   Nodes: ${health.number_of_nodes}`);
      
      this.emit('connected', { clusterName: health.cluster_name });

      await this.createIndexIfNotExists();
      
      console.log('✅ ElasticsearchService initialized\n');
      this.emit('initialized');

    } catch (error) {
      console.error('❌ Elasticsearch connection failed:', error);
      this.isConnected = false;
      this.emit('error', error);
      throw error;
    }
  }

  /**
   * Create emails index with mapping
   */
  private async createIndexIfNotExists(): Promise<void> {
    try {
      const exists = await this.client.indices.exists({ index: this.indexName });

      if (!exists) {
        console.log(`📝 Creating index: ${this.indexName}`);
        
        await this.client.indices.create({
          index: this.indexName,
          body: {
            settings: {
              number_of_shards: 1,
              number_of_replicas: 0,
              analysis: {
                analyzer: {
                  email_analyzer: {
                    type: 'custom',
                    tokenizer: 'standard',
                    filter: ['lowercase', 'stop', 'snowball'],
                  },
                },
              },
            },
            mappings: {
              properties: {
                uid: { type: 'long' },
                accountId: { type: 'keyword' },
                accountName: { type: 'keyword' },
                folder: { type: 'keyword' },
                messageId: { type: 'keyword' },
                subject: {
                  type: 'text',
                  analyzer: 'email_analyzer',
                  fields: {
                    keyword: { type: 'keyword' },
                  },
                },
                sender: {
                  properties: {
                    name: { type: 'text' },
                    address: { type: 'keyword' },
                  },
                },
                recipients: {
                  type: 'nested',
                  properties: {
                    name: { type: 'text' },
                    address: { type: 'keyword' },
                  },
                },
                cc: {
                  type: 'nested',
                  properties: {
                    name: { type: 'text' },
                    address: { type: 'keyword' },
                  },
                },
                date: { type: 'date' },
                internalDate: { type: 'date' },
                body: {
                  type: 'text',
                  analyzer: 'email_analyzer',
                },
                bodyPreview: { type: 'text' },
                size: { type: 'long' },
                flags: { type: 'keyword' },
                isRead: { type: 'boolean' },
                isAnswered: { type: 'boolean' },
                isFlagged: { type: 'boolean' },
                isDraft: { type: 'boolean' },
                hasAttachments: { type: 'boolean' },
                classification: {
                  properties: {
                    category: { type: 'keyword' },
                    confidence: { type: 'float' },
                    reasoning: { type: 'text' },
                    classifiedAt: { type: 'date' },
                  },
                },
                indexedAt: { type: 'date' },
              },
            },
          },
        });

        console.log(`✅ Index created: ${this.indexName}`);
        this.emit('indexCreated', { indexName: this.indexName });
      } else {
        console.log(`✓ Index exists: ${this.indexName}`);
      }
    } catch (error) {
      console.error('Error creating index:', error);
      throw error;
    }
  }

  /**
   * Index a single email
   */
  async indexEmail(
    email: EmailMessage, 
    folder: string = 'INBOX',
    classification?: EmailClassification
  ): Promise<string> {
    if (!this.isConnected) {
      throw new Error('Elasticsearch not connected');
    }

    try {
      const document: IndexedEmail = {
        uid: email.uid,
        accountId: email.accountId,
        accountName: email.accountName,
        folder,
        messageId: email.messageId,
        subject: email.envelope.subject,
        sender: {
          name: email.envelope.from[0]?.name || '',
          address: email.envelope.from[0]?.address || '',
        },
        recipients: email.envelope.to?.map(addr => ({
          name: addr.name,
          address: addr.address,
        })) || [],
        cc: email.envelope.cc?.map(addr => ({
          name: addr.name,
          address: addr.address,
        })),
        date: email.envelope.date,
        internalDate: email.internalDate,
        body: '',
        bodyPreview: email.envelope.subject.substring(0, 200),
        size: email.size,
        flags: Array.from(email.flags),
        isRead: email.isRead,
        isAnswered: email.isAnswered,
        isFlagged: email.isFlagged,
        isDraft: email.isDraft,
        hasAttachments: this.hasAttachments(email.bodyStructure),
        classification,
        indexedAt: new Date(),
      };

      const docId = `${email.accountId}-${email.uid}`;

      const result = await this.client.index({
        index: this.indexName,
        id: docId,
        document,
      });

      this.indexedCount++;
      this.emit('emailIndexed', { id: result._id, email: document });

      return result._id;
    } catch (error) {
      console.error('Error indexing email:', error);
      this.emit('indexError', { error, email });
      throw error;
    }
  }

  /**
   * Index multiple emails in bulk
   */
  async indexEmails(emails: EmailMessage[], folder: string = 'INBOX'): Promise<number> {
    if (!this.isConnected) {
      throw new Error('Elasticsearch not connected');
    }

    if (emails.length === 0) {
      return 0;
    }

    try {
      console.log(`📥 Indexing ${emails.length} emails...`);

      const operations = emails.flatMap(email => {
        const docId = `${email.accountId}-${email.uid}`;
        
        const document: IndexedEmail = {
          uid: email.uid,
          accountId: email.accountId,
          accountName: email.accountName,
          folder,
          messageId: email.messageId,
          subject: email.envelope.subject,
          sender: {
            name: email.envelope.from[0]?.name || '',
            address: email.envelope.from[0]?.address || '',
          },
          recipients: email.envelope.to?.map(addr => ({
            name: addr.name,
            address: addr.address,
          })) || [],
          cc: email.envelope.cc?.map(addr => ({
            name: addr.name,
            address: addr.address,
          })),
          date: email.envelope.date,
          internalDate: email.internalDate,
          body: '',
          bodyPreview: email.envelope.subject.substring(0, 200),
          size: email.size,
          flags: Array.from(email.flags),
          isRead: email.isRead,
          isAnswered: email.isAnswered,
          isFlagged: email.isFlagged,
          isDraft: email.isDraft,
          hasAttachments: this.hasAttachments(email.bodyStructure),
          indexedAt: new Date(),
        };

        return [
          { index: { _index: this.indexName, _id: docId } },
          document,
        ];
      });

      const bulkResponse = await this.client.bulk({ 
        refresh: true,
        operations 
      });

      if (bulkResponse.errors) {
        const erroredDocuments: any[] = [];
        bulkResponse.items.forEach((action: any, i: number) => {
          const operation = Object.keys(action)[0];
          if (action[operation].error) {
            erroredDocuments.push({
              status: action[operation].status,
              error: action[operation].error,
              operation: operations[i * 2],
              document: operations[i * 2 + 1],
            });
          }
        });
        console.error('❌ Some documents failed to index:', erroredDocuments.length);
      }

      const successCount = bulkResponse.items.filter(
        (item: any) => !item.index?.error
      ).length;

      this.indexedCount += successCount;
      
      console.log(`✅ Indexed ${successCount}/${emails.length} emails`);
      this.emit('bulkIndexed', { 
        total: emails.length, 
        successful: successCount,
        failed: emails.length - successCount 
      });

      return successCount;
    } catch (error) {
      console.error('Error bulk indexing emails:', error);
      this.emit('bulkIndexError', error);
      throw error;
    }
  }

  /**
   * Update email classification
   */
  async updateClassification(
    accountId: string,
    uid: number,
    classification: EmailClassification
  ): Promise<void> {
    const docId = `${accountId}-${uid}`;

    try {
      await this.client.update({
        index: this.indexName,
        id: docId,
        doc: {
          classification,
        },
      });

      this.emit('classificationUpdated', { accountId, uid, classification });
    } catch (error: any) {
      if (error.meta?.statusCode !== 404) {
        console.error('Error updating classification:', error);
        throw error;
      }
    }
  }

  /**
   * Search emails with filters
   */
  async search(query: EmailSearchQuery): Promise<SearchResult> {
    if (!this.isConnected) {
      throw new Error('Elasticsearch not connected');
    }

    try {
      const must: any[] = [];
      const filter: any[] = [];

      if (query.query) {
        must.push({
          multi_match: {
            query: query.query,
            fields: ['subject^3', 'body^2', 'sender.name', 'sender.address'],
            fuzziness: 'AUTO',
          },
        });
      }

      if (query.accountId) {
        filter.push({ term: { accountId: query.accountId } });
      }

      if (query.accountName) {
        filter.push({ term: { accountName: query.accountName } });
      }

      if (query.folder) {
        filter.push({ term: { folder: query.folder } });
      }

      if (query.from) {
        filter.push({ term: { 'sender.address': query.from } });
      }

      if (query.to) {
        filter.push({
          nested: {
            path: 'recipients',
            query: {
              term: { 'recipients.address': query.to },
            },
          },
        });
      }

      if (query.subject) {
        must.push({
          match: {
            subject: {
              query: query.subject,
              operator: 'and',
            },
          },
        });
      }

      if (query.startDate || query.endDate) {
        const dateRange: any = {};
        if (query.startDate) dateRange.gte = query.startDate;
        if (query.endDate) dateRange.lte = query.endDate;
        filter.push({ range: { date: dateRange } });
      }

      if (query.isRead !== undefined) {
        filter.push({ term: { isRead: query.isRead } });
      }

      if (query.isFlagged !== undefined) {
        filter.push({ term: { isFlagged: query.isFlagged } });
      }

      if (query.hasAttachments !== undefined) {
        filter.push({ term: { hasAttachments: query.hasAttachments } });
      }

      if (query.category) {
        filter.push({ term: { 'classification.category': query.category } });
      }

      const searchQuery: any = {
        bool: {
          must: must.length > 0 ? must : [{ match_all: {} }],
          filter,
        },
      };

      const result = await this.client.search({
        index: this.indexName,
        body: {
          query: searchQuery,
          sort: [{ date: { order: 'desc' } }],
          from: query.offset || 0,
          size: query.limit || 50,
        },
      });

      const hits = result.hits.hits.map((hit: any) => hit._source as IndexedEmail);

      this.emit('searchCompleted', {
        query,
        total: result.hits.total,
        count: hits.length,
      });

      return {
        total: typeof result.hits.total === 'number' 
          ? result.hits.total 
          : result.hits.total?.value || 0,
        hits,
        took: result.took,
        maxScore: result.hits.max_score || undefined,
      };
    } catch (error) {
      console.error('Search error:', error);
      this.emit('searchError', { query, error });
      throw error;
    }
  }

  async searchByFolder(folder: string, limit: number = 50): Promise<SearchResult> {
    return this.search({ folder, limit });
  }

  async searchByAccount(accountId: string, limit: number = 50): Promise<SearchResult> {
    return this.search({ accountId, limit });
  }

  async searchByAccountAndFolder(
    accountId: string,
    folder: string,
    limit: number = 50
  ): Promise<SearchResult> {
    return this.search({ accountId, folder, limit });
  }

  async getStatistics(): Promise<any> {
    if (!this.isConnected) {
      throw new Error('Elasticsearch not connected');
    }

    try {
      const result = await this.client.search({
        index: this.indexName,
        body: {
          size: 0,
          aggs: {
            by_account: {
              terms: { field: 'accountName', size: 100 },
            },
            by_folder: {
              terms: { field: 'folder', size: 100 },
            },
            by_sender: {
              terms: { field: 'sender.address', size: 10 },
            },
            unread_count: {
              filter: { term: { isRead: false } },
            },
            flagged_count: {
              filter: { term: { isFlagged: true } },
            },
            with_attachments: {
              filter: { term: { hasAttachments: true } },
            },
            by_category: {
              terms: { field: 'classification.category', size: 10 },
            },
            emails_over_time: {
              date_histogram: {
                field: 'date',
                calendar_interval: 'day',
                format: 'yyyy-MM-dd',
              },
            },
          },
        },
      });

      return result.aggregations;
    } catch (error) {
      console.error('Error getting statistics:', error);
      throw error;
    }
  }

  async deleteEmail(accountId: string, uid: number): Promise<void> {
    const docId = `${accountId}-${uid}`;
    
    try {
      await this.client.delete({
        index: this.indexName,
        id: docId,
      });

      this.emit('emailDeleted', { accountId, uid });
    } catch (error: any) {
      if (error.meta?.statusCode !== 404) {
        console.error('Error deleting email:', error);
        throw error;
      }
    }
  }

  async deleteAccountEmails(accountId: string): Promise<number> {
    try {
      const result = await this.client.deleteByQuery({
        index: this.indexName,
        body: {
          query: {
            term: { accountId },
          },
        },
      });

      const deleted = result.deleted || 0;
      this.emit('accountEmailsDeleted', { accountId, count: deleted });
      
      return deleted;
    } catch (error) {
      console.error('Error deleting account emails:', error);
      throw error;
    }
  }

  async refresh(): Promise<void> {
    await this.client.indices.refresh({ index: this.indexName });
  }

  private hasAttachments(bodyStructure: any): boolean {
    if (!bodyStructure) return false;
    
    if (Array.isArray(bodyStructure)) {
      return bodyStructure.some((part: any) => 
        part.disposition === 'attachment' || 
        (part.type && part.type !== 'text')
      );
    }
    
    return false;
  }

  async getIndexedCount(): Promise<number> {
    try {
      const result = await this.client.count({
        index: this.indexName,
      });

      return result.count;
    } catch (error) {
      console.error('Error getting count:', error);
      return 0;
    }
  }

  isServiceConnected(): boolean {
    return this.isConnected;
  }

  getSessionIndexedCount(): number {
    return this.indexedCount;
  }

  async close(): Promise<void> {
    if (this.client) {
      await this.client.close();
      this.isConnected = false;
      this.emit('closed');
      console.log('✅ Elasticsearch connection closed');
    }
  }
}

export const elasticsearchService = new ElasticsearchService();

