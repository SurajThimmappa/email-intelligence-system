import { ImapFlow } from 'imapflow';
import dotenv from 'dotenv';

dotenv.config();

/**
 * IMAP client configuration
 * Used for connecting to email servers
 */
export const createImapClient = () => {
  return new ImapFlow({
    host: process.env.IMAP_HOST || 'imap.gmail.com',
    port: Number(process.env.IMAP_PORT) || 993,
    secure: process.env.IMAP_SECURE === 'true',
    auth: {
      user: process.env.IMAP_USER || '',
      pass: process.env.IMAP_PASSWORD || '',
    },
    logger: false, // Set to console for debugging
  });
};

/**
 * Test IMAP connection
 */
export const testImapConnection = async (): Promise<boolean> => {
  const client = createImapClient();
  
  try {
    await client.connect();
    console.log('✅ IMAP connected successfully');
    
    // List mailboxes as a test
    const list = await client.list();
    console.log(`📬 Found ${list.length} mailboxes`);
    
    await client.logout();
    return true;
  } catch (error) {
    console.error('❌ IMAP connection failed:', error);
    return false;
  }
};

/**
 * Example: Fetch recent emails
 */
export const fetchRecentEmails = async (mailbox = 'INBOX', limit = 10) => {
  const client = createImapClient();
  
  try {
    await client.connect();
    
    // Select mailbox
    const lock = await client.getMailboxLock(mailbox);
    
    try {
      // Fetch last N messages
      const messages = [];
      for await (const message of client.fetch('1:*', { 
        envelope: true, 
        source: true 
      }, { 
        uid: true 
      })) {
        messages.push({
          uid: message.uid,
          subject: message.envelope.subject,
          from: message.envelope.from,
          date: message.envelope.date,
        });
        
        if (messages.length >= limit) break;
      }
      
      return messages;
    } finally {
      lock.release();
    }
  } catch (error) {
    console.error('Error fetching emails:', error);
    throw error;
  } finally {
    await client.logout();
  }
};

