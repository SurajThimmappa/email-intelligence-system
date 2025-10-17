/**
 * RAG Service Usage Examples
 * 
 * This file demonstrates how to use the RAG Service for:
 * - Generating reply suggestions
 * - Searching the knowledge base
 * - Adding custom documents
 */

import { ragService } from '../services/ragService.js';
import { productKnowledge } from '../data/productKnowledge.js';

/**
 * Example 1: Initialize and Load Knowledge Base
 */
async function example1_initialize() {
  console.log('=== Example 1: Initialize RAG Service ===\n');

  // Initialize the service
  await ragService.initialize();

  // Load product knowledge
  await ragService.addDocuments(productKnowledge);

  // Check status
  const stats = ragService.getStatistics();
  console.log('Status:', stats);
  console.log();
}

/**
 * Example 2: Generate Reply Suggestion
 */
async function example2_suggestReply() {
  console.log('=== Example 2: Suggest Reply ===\n');

  // Incoming email from a prospect
  const subject = 'Interested in your email management platform';
  const body = `Hi,

I'm reaching out because my sales team is struggling to manage multiple email accounts. 
We keep missing interested leads in our crowded inboxes.

Do you have any features that can help with this? What's the pricing like?

Thanks,
Sarah Johnson
Sales Manager @ TechCorp`;
  const from = 'sarah@techcorp.com';

  // Get AI-suggested reply
  const suggestion = await ragService.suggestReply(subject, body, from);

  console.log('Suggested Reply:');
  console.log(suggestion.suggestedReply);
  console.log('\nConfidence:', Math.round(suggestion.confidence * 100) + '%');
  console.log('\nReasoning:', suggestion.reasoning);
  console.log('\nContext Used:', suggestion.retrievedContext.length, 'documents');
  console.log();
}

/**
 * Example 3: Multiple Reply Scenarios
 */
async function example3_multipleScenarios() {
  console.log('=== Example 3: Multiple Scenarios ===\n');

  const scenarios = [
    {
      name: 'Demo Request',
      subject: 'Product Demo',
      body: 'I would like to see a demo of your product. When are you available?',
      from: 'john@example.com',
    },
    {
      name: 'Pricing Question',
      subject: 'Pricing Information',
      body: 'Can you send me your pricing details? We are a team of 10 people.',
      from: 'mary@startup.com',
    },
    {
      name: 'Technical Question',
      subject: 'Security Question',
      body: 'How do you handle data security? Is our email data stored on your servers?',
      from: 'tech@enterprise.com',
    },
  ];

  for (const scenario of scenarios) {
    console.log(`\n📧 Scenario: ${scenario.name}`);
    console.log(`From: ${scenario.from}`);
    console.log(`Subject: ${scenario.subject}\n`);

    const suggestion = await ragService.suggestReply(
      scenario.subject,
      scenario.body,
      scenario.from
    );

    console.log('Reply Preview:');
    const preview = suggestion.suggestedReply.substring(0, 200) + '...';
    console.log(preview);
    console.log(`\nConfidence: ${Math.round(suggestion.confidence * 100)}%`);
    console.log('---');
  }
}

/**
 * Example 4: Search Knowledge Base
 */
async function example4_searchKnowledge() {
  console.log('\n=== Example 4: Search Knowledge Base ===\n');

  const queries = [
    'What AI features do you have?',
    'How much does it cost?',
    'What integrations are supported?',
    'How long does setup take?',
  ];

  for (const query of queries) {
    console.log(`\n🔍 Query: "${query}"`);

    const results = await ragService.searchKnowledgeBase(query, 3);

    console.log(`Found ${results.length} results:\n`);

    results.forEach((result, i) => {
      console.log(`${i + 1}. [${result.metadata.type}] ${result.metadata.title}`);
      const preview = result.content.substring(0, 100) + '...';
      console.log(`   ${preview}`);
      console.log(`   Distance: ${result.distance?.toFixed(3)}`);
    });
  }
}

/**
 * Example 5: Add Custom Documents
 */
async function example5_customDocuments() {
  console.log('\n=== Example 5: Add Custom Documents ===\n');

  // Add custom company-specific information
  const customDocs = [
    {
      id: 'custom-company-values',
      content: `Our company values:
      - Customer First: We always prioritize customer needs
      - Innovation: We embrace new technologies
      - Transparency: Clear communication with clients
      - Quality: We never compromise on quality`,
      metadata: {
        type: 'product' as const,
        category: 'company',
        title: 'Company Values',
      },
    },
    {
      id: 'custom-response-time',
      content: `Response Time SLA:
      - Free tier: 48 hours
      - Paid tier: 24 hours
      - Enterprise: 4 hours
      We aim to exceed these targets and usually respond much faster.`,
      metadata: {
        type: 'product' as const,
        category: 'support',
        title: 'Response Time SLA',
      },
    },
  ];

  await ragService.addDocuments(customDocs);

  console.log(`Added ${customDocs.length} custom documents`);

  // Test with a query that uses the new documents
  const suggestion = await ragService.suggestReply(
    'Support Response Time',
    'What is your typical response time for support tickets?',
    'customer@example.com'
  );

  console.log('\nSuggested Reply:');
  console.log(suggestion.suggestedReply.substring(0, 200) + '...');
  console.log();
}

/**
 * Example 6: Listen to RAG Events
 */
async function example6_events() {
  console.log('=== Example 6: RAG Events ===\n');

  // Listen for reply suggestions
  ragService.on('replySuggested', (data) => {
    console.log(`✅ Reply suggested for: ${data.subject}`);
    console.log(`   Contexts used: ${data.contextsUsed}`);
  });

  // Listen for errors
  ragService.on('suggestionError', (data) => {
    console.error(`❌ Error suggesting reply:`, data.error.message);
  });

  // Generate a reply to trigger events
  await ragService.suggestReply(
    'Test Email',
    'This is a test email to trigger events',
    'test@example.com'
  );

  console.log();
}

/**
 * Main function - Run all examples
 */
async function main() {
  try {
    console.log('🔮 RAG Service Examples\n');
    console.log('=' .repeat(50) + '\n');

    // Initialize first
    await example1_initialize();

    // Run examples
    await example2_suggestReply();
    await example3_multipleScenarios();
    await example4_searchKnowledge();
    await example5_customDocuments();
    await example6_events();

    console.log('=' .repeat(50));
    console.log('\n✅ All examples completed!\n');

  } catch (error) {
    console.error('Error running examples:', error);
  }
}

// Export for use in other files
export {
  example1_initialize,
  example2_suggestReply,
  example3_multipleScenarios,
  example4_searchKnowledge,
  example5_customDocuments,
  example6_events,
};

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

