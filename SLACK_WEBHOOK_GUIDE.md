# Slack & Webhook Notifications Guide

Automatically notify your team when interested leads come in!

## 🎯 What You Get

When an email is classified as "Interested":
- ✅ **Slack Message** - Rich notification sent to your team channel
- ✅ **Webhook POST** - Data sent to your custom endpoint
- ✅ **Real-Time** - Notifications sent immediately as emails arrive
- ✅ **Detailed Info** - Includes subject, sender, confidence, AI reasoning

## 🚀 Quick Setup

### Step 1: Slack Integration (Optional)

#### A. Create Slack App

1. Go to https://api.slack.com/apps
2. Click **"Create New App"** → **"From scratch"**
3. Name it: `Email Lead Notifier`
4. Choose your workspace

#### B. Add Permissions

1. Go to **"OAuth & Permissions"**
2. Under **"Scopes"**, add these **Bot Token Scopes**:
   - `chat:write` - Send messages
   - `chat:write.public` - Send to public channels
3. Click **"Install to Workspace"**
4. Copy the **Bot User OAuth Token** (starts with `xoxb-`)

#### C. Invite Bot to Channel

In Slack:
```
/invite @Email Lead Notifier
```

Or add the bot from channel settings.

### Step 2: Webhook Integration (Optional)

#### A. Get a Webhook URL

**For Testing:**
1. Go to https://webhook.site
2. Copy your unique URL
3. All requests will be logged here

**For Production:**
- Use your own API endpoint
- Examples: Zapier, Make.com, n8n, custom server
- Must accept POST requests with JSON body

### Step 3: Configure Environment

Add to `backend/.env`:

```env
# Slack (Optional)
SLACK_BOT_TOKEN=xoxb-your-bot-token-here
SLACK_CHANNEL=#leads

# Webhook (Optional)
WEBHOOK_URL=https://webhook.site/your-unique-url
```

**Notes:**
- You can enable both Slack AND webhook
- Or just one of them
- Or neither (notifications disabled)
- Channel can be: `#channel-name` or `@username` or channel ID

### Step 4: Restart Server

```bash
cd backend
pnpm dev
```

You'll see:
```
🔔 Initializing Notification Service...
   📱 Slack connected as: Email Lead Notifier
✅ Slack integration enabled (channel: #leads)
✅ Webhook enabled (URL: https://webhook.site/abc...)
✅ Notification Service initialized
```

## 🎨 What It Looks Like

### Slack Message

When an interested email arrives, your team gets:

```
🎯 New Interested Lead Detected!

From: John Doe <john@example.com>
Account: Gmail Primary

Subject: Re: Your Product Demo
Date: 1/15/2024, 10:30:00 AM

Confidence: 92% 📊
Status: Unread 📧

AI Analysis:
Customer shows strong interest in scheduling a product demo and mentioned specific features they want to see.

Email UID: 12345 | Account: account1 | Classified: 1/15/2024, 10:30:00 AM
```

### Webhook Payload

```json
{
  "event": "email_interested",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "email": {
    "uid": 12345,
    "accountId": "account1",
    "accountName": "Gmail Primary",
    "subject": "Re: Your Product Demo",
    "from": {
      "name": "John Doe",
      "address": "john@example.com"
    },
    "date": "2024-01-15T10:30:00.000Z",
    "isRead": false
  },
  "classification": {
    "category": "Interested",
    "confidence": 0.92,
    "reasoning": "Customer shows strong interest..."
  }
}
```

## 📡 API Endpoints

### Get Status

```bash
GET /api/notifications/status
```

Response:
```json
{
  "status": "success",
  "isInitialized": true,
  "slackEnabled": true,
  "webhookEnabled": true,
  "totalNotifications": 42,
  "slackChannel": "#leads",
  "webhookUrl": "https://webhook.site/abc..."
}
```

### Send Test Notification

```bash
POST /api/notifications/test
Content-Type: application/json

{
  "channel": "#test-channel"
}
```

Response:
```json
{
  "status": "success",
  "message": "Test notification sent",
  "results": {
    "slack": true,
    "webhook": true
  }
}
```

### Get Statistics

```bash
GET /api/notifications/stats
```

## 🧪 Testing

### 1. Test Notifications

```bash
# Test both Slack and webhook
curl -X POST http://localhost:4000/api/notifications/test \
  -H "Content-Type: application/json" \
  -d '{}'

# Test with specific channel
curl -X POST http://localhost:4000/api/notifications/test \
  -H "Content-Type: application/json" \
  -d '{"channel": "#test"}'
```

### 2. Check Status

```bash
curl http://localhost:4000/api/notifications/status
```

### 3. Send Real Email

1. Send an email to your configured Gmail/Outlook
2. Use keywords that indicate interest: "interested", "demo", "schedule", "learn more"
3. Watch notifications arrive in real-time!

## 💡 Use Cases

### 1. Sales Team Alerts

Configure a dedicated Slack channel for sales:

```env
SLACK_CHANNEL=#sales-leads
```

When interested emails arrive, the sales team gets instant notifications!

### 2. CRM Integration

Use webhook to send data to your CRM:

```env
WEBHOOK_URL=https://your-crm.com/api/leads
```

Automatically create new leads in your CRM.

### 3. Zapier/Make Integration

1. Create a webhook trigger in Zapier/Make
2. Copy the webhook URL
3. Set up actions:
   - Add to Google Sheets
   - Create Trello card
   - Send SMS
   - Update Airtable
   - Create HubSpot contact

### 4. Custom Processing

Build your own webhook endpoint:

```javascript
// Express server
app.post('/webhook/interested-emails', (req, res) => {
  const { email, classification } = req.body;
  
  // Your custom logic
  if (classification.confidence > 0.8) {
    notifySalesManager(email);
    createLead(email);
  }
  
  res.json({ received: true });
});
```

## 🔐 Security Best Practices

### Slack Token

- ✅ Never commit tokens to git
- ✅ Use environment variables
- ✅ Rotate tokens regularly
- ✅ Set minimal required permissions

### Webhook Security

For production webhooks:

1. **Use HTTPS** - Always encrypt data in transit
2. **Add Authentication** - Use API keys or signatures
3. **Validate Payloads** - Check data before processing
4. **Rate Limiting** - Prevent abuse
5. **IP Whitelisting** - Only allow your server

Example with authentication:

```env
WEBHOOK_URL=https://api.example.com/leads
WEBHOOK_AUTH_TOKEN=your-secret-token
```

Then update the webhook code to include:
```typescript
headers: {
  'Authorization': `Bearer ${process.env.WEBHOOK_AUTH_TOKEN}`
}
```

## 🐛 Troubleshooting

### Slack Not Working

**Error: `not_in_channel`**
- Solution: Invite the bot to your channel: `/invite @Email Lead Notifier`

**Error: `invalid_auth`**
- Solution: Check your `SLACK_BOT_TOKEN` is correct and starts with `xoxb-`

**Error: `channel_not_found`**
- Solution: Verify channel name includes `#` (e.g., `#leads` not `leads`)

### Webhook Not Working

**Timeout Errors**
- Check webhook URL is accessible
- Try testing with webhook.site first
- Verify endpoint accepts POST requests

**Connection Refused**
- Ensure webhook server is running
- Check firewall settings
- Verify URL is correct (https, not http)

### No Notifications Sent

```
ℹ️  Notifications not configured, skipping...
```

**Solution:**
- Add at least one: `SLACK_BOT_TOKEN` or `WEBHOOK_URL` to `.env`
- Restart the server

## 📊 Monitoring

### Check Notification Count

```bash
curl http://localhost:4000/api/notifications/stats
```

### View Console Logs

The server logs every notification:

```
📧 NEW EMAIL RECEIVED
   🤖 Classified as: Interested (92%)
   📢 Sending interested email notification...
   ✅ Slack notification sent
   ✅ Webhook notification sent
```

### Slack History

View all notifications in Slack channel history.

### Webhook Logs

- webhook.site: View all requests in browser
- Custom endpoint: Check your server logs

## 🎓 Advanced Configuration

### Multiple Channels

To send to multiple Slack channels, you can:

1. **Option A:** Create multiple Slack apps with different channels
2. **Option B:** Modify the code to support array of channels
3. **Option C:** Use Slack workflows to forward messages

### Conditional Notifications

Modify `backend/src/index.ts` to add conditions:

```typescript
// Only notify for high-confidence classifications
if (classification.category === 'Interested' && 
    classification.confidence > 0.85) {
  await notificationService.notifyInterestedEmail(email, classification);
}

// Or filter by sender domain
const senderDomain = email.envelope.from[0]?.address.split('@')[1];
if (senderDomain === 'important-client.com') {
  await notificationService.notifyInterestedEmail(email, classification);
}
```

### Custom Slack Message Format

Edit `backend/src/services/notificationService.ts` to customize the Slack message blocks.

### Multiple Webhooks

To send to multiple endpoints:

```typescript
// In notificationService.ts
const webhookUrls = [
  process.env.WEBHOOK_URL_1,
  process.env.WEBHOOK_URL_2,
  process.env.WEBHOOK_URL_3,
];

for (const url of webhookUrls) {
  if (url) await axios.post(url, payload);
}
```

## 📋 Checklist

Setup checklist:

- [ ] Created Slack app (if using Slack)
- [ ] Added bot token to `.env`
- [ ] Invited bot to channel
- [ ] Added webhook URL to `.env` (if using webhook)
- [ ] Restarted server
- [ ] Tested with `/api/notifications/test`
- [ ] Sent test email
- [ ] Verified notifications work

## 🎉 Summary

Now you have:

✅ **Slack alerts** - Team notified instantly  
✅ **Webhook integration** - Data sent to any endpoint  
✅ **Real-time notifications** - As emails arrive  
✅ **Rich information** - All email details included  
✅ **AI insights** - Classification reasoning  
✅ **Easy testing** - Test endpoints available  
✅ **Production ready** - Error handling included  

Never miss an interested lead again! 🎯📧

## 🔗 Useful Links

- Slack API: https://api.slack.com/
- Slack Block Kit Builder: https://app.slack.com/block-kit-builder
- Webhook.site: https://webhook.site
- Zapier Webhooks: https://zapier.com/help/doc/how-use-webhooks-zapier
- Make.com Webhooks: https://www.make.com/en/help/tools/webhooks

Happy notifying! 🚀

