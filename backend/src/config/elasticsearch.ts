import { Client } from '@elastic/elasticsearch';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Elasticsearch client configuration
 * Make sure Elasticsearch is running before using this client
 */
export const elasticsearchClient = new Client({
  node: process.env.ELASTICSEARCH_NODE || 'http://localhost:9200',
  auth: {
    username: process.env.ELASTICSEARCH_USERNAME || 'elastic',
    password: process.env.ELASTICSEARCH_PASSWORD || 'changeme',
  },
});

/**
 * Test Elasticsearch connection
 */
export const testElasticsearchConnection = async (): Promise<boolean> => {
  try {
    const health = await elasticsearchClient.cluster.health();
    console.log('✅ Elasticsearch connected:', health.cluster_name);
    return true;
  } catch (error) {
    console.error('❌ Elasticsearch connection failed:', error);
    return false;
  }
};

/**
 * Create an index if it doesn't exist
 */
export const createIndexIfNotExists = async (indexName: string) => {
  try {
    const exists = await elasticsearchClient.indices.exists({ index: indexName });
    if (!exists) {
      await elasticsearchClient.indices.create({ index: indexName });
      console.log(`✅ Index '${indexName}' created`);
    }
  } catch (error) {
    console.error(`❌ Error creating index '${indexName}':`, error);
  }
};

