# Simple /emails API Guide

Clean and intuitive API for searching and filtering emails.

## 🎯 Overview

The `/emails` endpoints provide a unified, simple interface for accessing emails. It automatically uses Elasticsearch when available, falling back to IMAP when needed.

## 📡 Endpoints

### 1. Universal Search

```
GET /emails?query=...&account=...&folder=...
```

Search emails using query parameters. Supports all filters in a single endpoint.

**Query Parameters:**
- `query` - Full-text search term
- `account` or `accountId` - Filter by account ID
- `folder` - Filter by folder (INBOX, Sent, etc.)
- `from` - Filter by sender email
- `to` - Filter by recipient email
- `subject` - Filter by subject
- `startDate` - Start date (YYYY-MM-DD)
- `endDate` - End date (YYYY-MM-DD)
- `isRead` - Filter by read status (true/false)
- `isFlagged` - Filter by flagged status (true/false)
- `hasAttachments` - Filter by attachments (true/false)
- `limit` - Max results (default: 50)
- `offset` - Pagination offset

**Examples:**

```bash
# Simple search
curl "http://localhost:4000/emails?query=meeting"

# Search in specific account
curl "http://localhost:4000/emails?query=invoice&account=account1"

# Search unread emails from specific sender
curl "http://localhost:4000/emails?from=boss@company.com&isRead=false"

# Complex query
curl "http://localhost:4000/emails?query=project&account=account1&folder=INBOX&startDate=2024-01-01&isRead=false&limit=20"
```

**Response:**
```json
{
  "status": "success",
  "source": "elasticsearch",
  "total": 45,
  "count": 20,
  "took": 12,
  "emails": [
    {
      "uid": 12345,
      "accountId": "account1",
      "accountName": "Gmail Primary",
      "folder": "INBOX",
      "subject": "Project Meeting",
      "sender": {
        "name": "John Doe",
        "address": "john@example.com"
      },
      "date": "2024-01-15T10:00:00.000Z",
      "isRead": false,
      "isFlagged": false
    }
  ]
}
```

### 2. Get Emails by Folder

```
GET /emails/folder/:folder
```

Get all emails from a specific folder.

**Parameters:**
- `:folder` - Folder name (INBOX, Sent, Drafts, Trash, etc.)

**Query Parameters:**
- `account` - Optional: Filter by account ID
- `limit` - Max results (default: 50)

**Examples:**

```bash
# Get INBOX emails
curl "http://localhost:4000/emails/folder/INBOX"

# Get Sent emails from specific account
curl "http://localhost:4000/emails/folder/Sent?account=account1"

# Get Drafts with limit
curl "http://localhost:4000/emails/folder/Drafts?limit=10"
```

**Response:**
```json
{
  "status": "success",
  "source": "elasticsearch",
  "folder": "INBOX",
  "accountId": "all",
  "total": 195,
  "count": 50,
  "took": 8,
  "emails": [...]
}
```

### 3. Get Emails by Account

```
GET /emails/account/:id
```

Get all emails from a specific account.

**Parameters:**
- `:id` - Account ID (account1, account2, etc.)

**Query Parameters:**
- `folder` - Optional: Filter by folder
- `limit` - Max results (default: 50)

**Examples:**

```bash
# Get all emails from account1
curl "http://localhost:4000/emails/account/account1"

# Get INBOX emails from account1
curl "http://localhost:4000/emails/account/account1?folder=INBOX"

# Get recent 20 emails
curl "http://localhost:4000/emails/account/account1?limit=20"
```

**Response:**
```json
{
  "status": "success",
  "source": "elasticsearch",
  "accountId": "account1",
  "folder": "all",
  "total": 127,
  "count": 50,
  "took": 10,
  "emails": [...]
}
```

### 4. Get Recent Emails

```
GET /emails/recent
```

Get the most recent emails across all accounts.

**Query Parameters:**
- `limit` - Max results (default: 20)
- `account` - Optional: Filter by account ID

**Examples:**

```bash
# Get 20 most recent emails
curl "http://localhost:4000/emails/recent"

# Get 50 most recent from specific account
curl "http://localhost:4000/emails/recent?limit=50&account=account1"
```

**Response:**
```json
{
  "status": "success",
  "source": "elasticsearch",
  "count": 20,
  "emails": [
    {
      "subject": "Latest Update",
      "date": "2024-01-15T15:30:00.000Z",
      ...
    }
  ]
}
```

### 5. Get Unread Emails

```
GET /emails/unread
```

Get all unread emails.

**Query Parameters:**
- `limit` - Max results (default: 50)
- `account` - Optional: Filter by account ID

**Examples:**

```bash
# Get unread emails
curl "http://localhost:4000/emails/unread"

# Get unread from specific account
curl "http://localhost:4000/emails/unread?account=account1"

# Get first 10 unread
curl "http://localhost:4000/emails/unread?limit=10"
```

**Response:**
```json
{
  "status": "success",
  "source": "elasticsearch",
  "total": 45,
  "count": 45,
  "emails": [...]
}
```

### 6. Get Email Statistics

```
GET /emails/stats
```

Get email statistics and aggregations.

**Example:**

```bash
curl "http://localhost:4000/emails/stats"
```

**Response:**
```json
{
  "status": "success",
  "statistics": {
    "by_account": {
      "buckets": [
        { "key": "Gmail Primary", "doc_count": 127 },
        { "key": "Outlook Work", "doc_count": 84 }
      ]
    },
    "by_folder": {
      "buckets": [
        { "key": "INBOX", "doc_count": 195 },
        { "key": "Sent", "doc_count": 16 }
      ]
    },
    "unread_count": { "doc_count": 45 },
    "flagged_count": { "doc_count": 12 }
  }
}
```

## 🔄 Data Source

The API automatically selects the best data source:

- **Elasticsearch** (when available):
  - Fast full-text search
  - Advanced filtering
  - Aggregations
  - Indicated by: `"source": "elasticsearch"`

- **IMAP** (fallback):
  - Direct email access
  - Real-time data
  - Indicated by: `"source": "imap"`

## 📝 Common Use Cases

### Search for Specific Topic

```bash
curl "http://localhost:4000/emails?query=invoice"
```

### Get Today's Unread Emails

```bash
curl "http://localhost:4000/emails/unread"
```

### Get Emails from Specific Person

```bash
curl "http://localhost:4000/emails?from=john@example.com"
```

### Get Last Week's Emails

```bash
START_DATE=$(date -d '7 days ago' +%Y-%m-%d)
curl "http://localhost:4000/emails?startDate=$START_DATE"
```

### Get Flagged Emails in INBOX

```bash
curl "http://localhost:4000/emails?folder=INBOX&isFlagged=true"
```

### Get Emails with Attachments

```bash
curl "http://localhost:4000/emails?hasAttachments=true"
```

### Paginate Results

```bash
# Page 1 (first 50)
curl "http://localhost:4000/emails?limit=50&offset=0"

# Page 2 (next 50)
curl "http://localhost:4000/emails?limit=50&offset=50"

# Page 3
curl "http://localhost:4000/emails?limit=50&offset=100"
```

## 🎨 Frontend Integration

### React Example

```typescript
// Fetch recent emails
const fetchRecent = async () => {
  const response = await fetch('http://localhost:4000/emails/recent?limit=20');
  const data = await response.json();
  setEmails(data.emails);
};

// Search emails
const searchEmails = async (query: string) => {
  const response = await fetch(
    `http://localhost:4000/emails?query=${encodeURIComponent(query)}`
  );
  const data = await response.json();
  setSearchResults(data.emails);
};

// Get unread count
const getUnreadCount = async () => {
  const response = await fetch('http://localhost:4000/emails/unread');
  const data = await response.json();
  setUnreadCount(data.total);
};
```

### JavaScript Example

```javascript
// Universal search function
async function searchEmails(filters) {
  const params = new URLSearchParams(filters);
  const response = await fetch(`http://localhost:4000/emails?${params}`);
  const data = await response.json();
  return data.emails;
}

// Usage
const emails = await searchEmails({
  query: 'meeting',
  account: 'account1',
  isRead: false,
  limit: 10
});
```

## 🔧 Query Building

### Build Complex Queries

```javascript
const buildQuery = (filters) => {
  const params = new URLSearchParams();
  
  if (filters.search) params.append('query', filters.search);
  if (filters.account) params.append('account', filters.account);
  if (filters.folder) params.append('folder', filters.folder);
  if (filters.from) params.append('from', filters.from);
  if (filters.unread) params.append('isRead', 'false');
  if (filters.flagged) params.append('isFlagged', 'true');
  if (filters.startDate) params.append('startDate', filters.startDate);
  if (filters.limit) params.append('limit', filters.limit);
  
  return params.toString();
};

// Use it
const query = buildQuery({
  search: 'invoice',
  account: 'account1',
  unread: true,
  limit: 20
});

const response = await fetch(`http://localhost:4000/emails?${query}`);
```

## ⚡ Performance Tips

1. **Use Limits**: Always specify a reasonable limit
   ```bash
   curl "http://localhost:4000/emails?limit=20"
   ```

2. **Filter Early**: Use specific filters to reduce result set
   ```bash
   curl "http://localhost:4000/emails?account=account1&folder=INBOX"
   ```

3. **Use Pagination**: For large result sets
   ```bash
   curl "http://localhost:4000/emails?limit=50&offset=0"
   ```

4. **Specific Dates**: Use date ranges when possible
   ```bash
   curl "http://localhost:4000/emails?startDate=2024-01-01&endDate=2024-01-31"
   ```

## 🐛 Error Handling

### Service Not Available

```json
{
  "status": "error",
  "message": "Email service not initialized"
}
```

### Elasticsearch Not Available

If Elasticsearch is not running, the API automatically falls back to IMAP:

```json
{
  "status": "success",
  "source": "imap",
  ...
}
```

### Invalid Parameters

```json
{
  "status": "error",
  "message": "Account ID parameter is required"
}
```

## 🔄 Comparison with Other Endpoints

| Feature | `/emails` | `/api/emails` | `/api/search` |
|---------|-----------|---------------|---------------|
| Interface | Simple query params | REST-style | POST with body |
| Search | ✅ | ✅ | ✅ |
| Filter by folder | ✅ | ❌ | ✅ |
| Filter by account | ✅ | ✅ | ✅ |
| Fallback to IMAP | ✅ | ✅ | ❌ |
| Statistics | ✅ | ❌ | ✅ |
| Best for | Quick queries | Programmatic | Complex searches |

## 📊 Response Fields

All endpoints return emails with these fields:

```typescript
{
  uid: number;              // Unique ID
  accountId: string;        // Account identifier
  accountName: string;      // Account name
  folder: string;           // Folder name
  subject: string;          // Email subject
  sender: {                 // Sender info
    name: string;
    address: string;
  };
  recipients: Array<...>;   // To recipients
  cc?: Array<...>;          // CC recipients
  date: Date;               // Send date
  isRead: boolean;          // Read status
  isAnswered: boolean;      // Replied status
  isFlagged: boolean;       // Flagged status
  isDraft: boolean;         // Draft status
  hasAttachments: boolean;  // Has attachments
  size?: number;            // Size in bytes
}
```

## 🎯 Summary

The `/emails` API provides:

✅ **Simple** - Clean query parameter interface  
✅ **Unified** - One endpoint for all searches  
✅ **Smart** - Auto-selects best data source  
✅ **Fast** - Uses Elasticsearch when available  
✅ **Reliable** - Falls back to IMAP if needed  
✅ **Flexible** - Supports all common filters  

Perfect for building email applications! 📧🚀

