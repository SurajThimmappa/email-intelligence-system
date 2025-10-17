# IMAP Quick Start Guide

## 🚀 Get Started in 3 Steps

### Step 1: Configure Your Email Accounts

Edit `backend/.env` (a template is already created):

```env
# Account 1 - Gmail
IMAP_ACCOUNT1_NAME=My Gmail
IMAP_ACCOUNT1_HOST=imap.gmail.com
IMAP_ACCOUNT1_PORT=993
IMAP_ACCOUNT1_USER=your-email@gmail.com
IMAP_ACCOUNT1_PASSWORD=your-app-password
IMAP_ACCOUNT1_SECURE=true
IMAP_ACCOUNT1_ENABLED=true

# Account 2 - Outlook
IMAP_ACCOUNT2_NAME=My Outlook
IMAP_ACCOUNT2_HOST=outlook.office365.com
IMAP_ACCOUNT2_PORT=993
IMAP_ACCOUNT2_USER=your-email@outlook.com
IMAP_ACCOUNT2_PASSWORD=your-password
IMAP_ACCOUNT2_SECURE=true
IMAP_ACCOUNT2_ENABLED=true
```

### Step 2: Get Gmail App Password (if using Gmail)

1. Go to https://myaccount.google.com/apppasswords
2. Generate a new app password
3. Copy the 16-character password
4. Paste it in `.env` as `IMAP_ACCOUNT1_PASSWORD`

### Step 3: Start the Server

```bash
cd backend
pnpm install
pnpm dev
```

## ✅ What Happens

When the server starts:

```
🚀 Server is running on http://localhost:4000
✅ Loaded IMAP account: My Gmail (your-email@gmail.com)
✅ Loaded IMAP account: My Outlook (your-email@outlook.com)
📧 Total IMAP accounts loaded: 2
✅ Account My Gmail added and connected
✅ [My Gmail] IDLE mode started
✅ Account My Outlook added and connected
✅ [My Outlook] IDLE mode started
```

Now send yourself a test email and watch the console:

```
📧 New email received on account account1
   Subject: Test Email
   From: sender@example.com
```

## 🧪 Test the API

```bash
# Check account status
curl http://localhost:4000/api/email/status

# Get recent messages from Gmail
curl http://localhost:4000/api/email/messages/account1?limit=5

# Get messages from all accounts
curl http://localhost:4000/api/email/messages?limit=10

# List all configured accounts
curl http://localhost:4000/api/email/accounts
```

## 📚 Full Documentation

- **Complete Setup Guide**: See `IMAP_GUIDE.md`
- **API Documentation**: See `README.md`
- **Configuration Options**: See `.env.example`

## ⚙️ Key Features

✅ Multiple IMAP accounts  
✅ Real-time notifications (IDLE mode)  
✅ Auto-reconnection  
✅ Gmail & Outlook support  
✅ RESTful API  
✅ Event-driven architecture  

## 🛑 Disable IMAP (Optional)

If you don't want to use IMAP features, simply set:

```env
IMAP_ACCOUNT1_ENABLED=false
IMAP_ACCOUNT2_ENABLED=false
```

Or disable IDLE mode globally:

```env
IMAP_IDLE_ENABLED=false
```

The server will run normally without IMAP functionality.

---

Need help? Check `IMAP_GUIDE.md` for detailed instructions!

