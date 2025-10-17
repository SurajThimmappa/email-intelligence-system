# 🚀 Production Deployment Guide

Complete guide for deploying the AI Email Management System to production.

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Environment Setup](#environment-setup)
3. [Docker Deployment](#docker-deployment)
4. [Server Deployment](#server-deployment)
5. [Security Configuration](#security-configuration)
6. [Performance Tuning](#performance-tuning)
7. [Monitoring & Logging](#monitoring--logging)
8. [Backup & Recovery](#backup--recovery)
9. [Troubleshooting](#troubleshooting)

## 🎯 Prerequisites

### Required Software

- **Node.js**: 18.x or higher
- **Docker**: 20.x or higher
- **Docker Compose**: 2.x or higher
- **pnpm**: 8.x or higher
- **Nginx**: 1.18+ (for reverse proxy)
- **SSL Certificate**: Let's Encrypt recommended

### Required Services

- **Server**: 2+ CPU cores, 4GB+ RAM
- **Storage**: 20GB+ SSD
- **Domain**: Registered domain with DNS access
- **Email Accounts**: Gmail/Outlook with IMAP enabled
- **API Keys**: OpenAI or Gemini API key

### Recommended Cloud Providers

- **DigitalOcean**: $20/month Droplet
- **AWS EC2**: t3.medium instance
- **Google Cloud**: e2-medium instance
- **Azure**: B2s VM

## 🔧 Environment Setup

### 1. Server Preparation

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/download/v2.20.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install pnpm
npm install -g pnpm

# Install Nginx
sudo apt install -y nginx

# Install PM2 (process manager)
npm install -g pm2
```

### 2. Create Application User

```bash
# Create user
sudo useradd -m -s /bin/bash emailapp
sudo usermod -aG docker emailapp

# Switch to user
sudo su - emailapp
```

### 3. Clone Repository

```bash
cd /home/emailapp
git clone https://github.com/yourusername/email-management-system.git
cd email-management-system
```

## 📦 Docker Deployment

### 1. Production Docker Compose

Create `docker-compose.prod.yml`:

```yaml
version: '3.8'

services:
  elasticsearch:
    image: docker.elastic.co/elasticsearch/elasticsearch:8.11.0
    container_name: elasticsearch
    environment:
      - discovery.type=single-node
      - xpack.security.enabled=true
      - ELASTIC_PASSWORD=${ELASTICSEARCH_PASSWORD}
      - "ES_JAVA_OPTS=-Xms2g -Xmx2g"
    ports:
      - "127.0.0.1:9200:9200"
    volumes:
      - elasticsearch_data:/usr/share/elasticsearch/data
    restart: unless-stopped
    networks:
      - email-network
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"

  chromadb:
    image: chromadb/chroma:latest
    container_name: chromadb
    ports:
      - "127.0.0.1:8000:8000"
    volumes:
      - chromadb_data:/chroma/chroma
    environment:
      - IS_PERSISTENT=TRUE
      - PERSIST_DIRECTORY=/chroma/chroma
      - ANONYMIZED_TELEMETRY=FALSE
    restart: unless-stopped
    networks:
      - email-network
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"

  kibana:
    image: docker.elastic.co/kibana/kibana:8.11.0
    container_name: kibana
    environment:
      - ELASTICSEARCH_HOSTS=http://elasticsearch:9200
      - ELASTICSEARCH_USERNAME=elastic
      - ELASTICSEARCH_PASSWORD=${ELASTICSEARCH_PASSWORD}
    ports:
      - "127.0.0.1:5601:5601"
    depends_on:
      - elasticsearch
    restart: unless-stopped
    networks:
      - email-network
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"

volumes:
  elasticsearch_data:
    driver: local
  chromadb_data:
    driver: local

networks:
  email-network:
    driver: bridge
```

### 2. Start Docker Services

```bash
# Create .env for Docker
echo "ELASTICSEARCH_PASSWORD=$(openssl rand -base64 32)" > .env.docker

# Start services
docker-compose -f docker-compose.prod.yml up -d

# Verify services
docker-compose ps
docker-compose logs -f
```

## 💻 Server Deployment

### 1. Backend Setup

```bash
cd backend

# Install dependencies
pnpm install --prod

# Build TypeScript
pnpm build

# Create production .env
cp .env.example .env.production
```

Edit `.env.production`:

```env
# Server
NODE_ENV=production
PORT=4000
LOG_LEVEL=info

# IMAP Accounts
IMAP_ACCOUNT1_NAME=Gmail Primary
IMAP_ACCOUNT1_HOST=imap.gmail.com
IMAP_ACCOUNT1_PORT=993
IMAP_ACCOUNT1_USER=your-email@gmail.com
IMAP_ACCOUNT1_PASSWORD=your-app-password
IMAP_ACCOUNT1_SECURE=true
IMAP_ACCOUNT1_ENABLED=true

# AI Classification
OPENAI_API_KEY=sk-prod-your-key-here
OPENAI_MODEL=gpt-3.5-turbo

# Elasticsearch
ELASTICSEARCH_NODE=http://localhost:9200
ELASTICSEARCH_USERNAME=elastic
ELASTICSEARCH_PASSWORD=your-elastic-password

# ChromaDB
CHROMA_URL=http://localhost:8000

# Notifications
SLACK_BOT_TOKEN=xoxb-your-prod-token
SLACK_CHANNEL_ID=C01234567
WEBHOOK_URL=https://your-prod-webhook.com

# Security
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
```

### 2. Frontend Setup

```bash
cd ../frontend

# Install dependencies
pnpm install

# Create production .env
cat > .env.production << EOF
VITE_API_URL=https://api.yourdomain.com
EOF

# Build for production
pnpm build

# Verify build
ls -lh dist/
```

### 3. PM2 Process Management

Create `ecosystem.config.js`:

```javascript
module.exports = {
  apps: [{
    name: 'email-backend',
    script: 'dist/index.js',
    cwd: '/home/emailapp/email-management-system/backend',
    instances: 2,
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 4000
    },
    error_file: '/home/emailapp/logs/backend-error.log',
    out_file: '/home/emailapp/logs/backend-out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    merge_logs: true,
    max_memory_restart: '1G',
    restart_delay: 4000,
    watch: false
  }]
};
```

Start with PM2:

```bash
# Create logs directory
mkdir -p /home/emailapp/logs

# Start backend
cd /home/emailapp/email-management-system/backend
pm2 start ecosystem.config.js

# Save PM2 configuration
pm2 save

# Set up PM2 to start on boot
pm2 startup
# Run the command it outputs

# Monitor
pm2 monit
pm2 logs
```

## 🔒 Security Configuration

### 1. Nginx Reverse Proxy

Create `/etc/nginx/sites-available/email-app`:

```nginx
# Redirect HTTP to HTTPS
server {
    listen 80;
    listen [::]:80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

# API Server
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name api.yourdomain.com;

    # SSL Configuration
    ssl_certificate /etc/letsencrypt/live/api.yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.yourdomain.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;
    ssl_session_cache shared:SSL:10m;

    # Security Headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

    # Logging
    access_log /var/log/nginx/api-access.log;
    error_log /var/log/nginx/api-error.log;

    # Proxy to backend
    location / {
        proxy_pass http://localhost:4000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # Timeouts
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
        
        # Buffer settings
        proxy_buffering on;
        proxy_buffer_size 4k;
        proxy_buffers 8 4k;
        proxy_busy_buffers_size 8k;
    }
}

# Frontend Server
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    # SSL Configuration (same as above)
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;

    # Security Headers (same as above)
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

    # Logging
    access_log /var/log/nginx/frontend-access.log;
    error_log /var/log/nginx/frontend-error.log;

    # Root directory
    root /home/emailapp/email-management-system/frontend/dist;
    index index.html;

    # Compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml+rss application/json application/javascript;

    # Cache static assets
    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # SPA routing
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

Enable site:

```bash
sudo ln -s /etc/nginx/sites-available/email-app /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 2. SSL Certificate (Let's Encrypt)

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Obtain certificates
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
sudo certbot --nginx -d api.yourdomain.com

# Auto-renewal
sudo certbot renew --dry-run
```

### 3. Firewall Configuration

```bash
# Install UFW
sudo apt install -y ufw

# Allow SSH, HTTP, HTTPS
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Enable firewall
sudo ufw enable

# Check status
sudo ufw status
```

## ⚡ Performance Tuning

### 1. Node.js Optimization

```bash
# Increase file descriptor limits
sudo nano /etc/security/limits.conf
```

Add:
```
emailapp soft nofile 65536
emailapp hard nofile 65536
```

### 2. Elasticsearch Tuning

Edit `docker-compose.prod.yml`:

```yaml
elasticsearch:
  environment:
    - "ES_JAVA_OPTS=-Xms2g -Xmx2g"  # Increase heap size
  ulimits:
    memlock:
      soft: -1
      hard: -1
    nofile:
      soft: 65536
      hard: 65536
```

### 3. Nginx Tuning

Edit `/etc/nginx/nginx.conf`:

```nginx
worker_processes auto;
worker_rlimit_nofile 65536;

events {
    worker_connections 4096;
    use epoll;
    multi_accept on;
}

http {
    # ... existing config ...
    
    # Connection keepalive
    keepalive_timeout 65;
    keepalive_requests 100;
    
    # Buffer sizes
    client_body_buffer_size 10K;
    client_header_buffer_size 1k;
    client_max_body_size 10m;
    large_client_header_buffers 4 16k;
}
```

## 📊 Monitoring & Logging

### 1. PM2 Monitoring

```bash
# Real-time monitoring
pm2 monit

# View logs
pm2 logs email-backend
pm2 logs email-backend --lines 100

# Flush logs
pm2 flush
```

### 2. Log Rotation

Create `/etc/logrotate.d/email-app`:

```
/home/emailapp/logs/*.log {
    daily
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 emailapp emailapp
    sharedscripts
    postrotate
        pm2 reloadLogs
    endscript
}

/home/emailapp/email-management-system/backend/logs/*.log {
    daily
    rotate 30
    compress
    delaycompress
    notifempty
    create 0640 emailapp emailapp
    maxage 30
}
```

### 3. Docker Logs

```bash
# View logs
docker-compose logs -f --tail=100

# Clean old logs
docker system prune -f
```

## 💾 Backup & Recovery

### 1. Database Backup

```bash
#!/bin/bash
# backup.sh

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR=/home/emailapp/backups

# Create backup directory
mkdir -p $BACKUP_DIR

# Backup Elasticsearch
docker exec elasticsearch \
  /usr/share/elasticsearch/bin/elasticsearch-snapshot \
  create snapshot-$DATE

# Backup ChromaDB
docker cp chromadb:/chroma/chroma $BACKUP_DIR/chromadb-$DATE

# Compress
tar -czf $BACKUP_DIR/backup-$DATE.tar.gz \
  $BACKUP_DIR/chromadb-$DATE

# Clean old backups (keep last 7 days)
find $BACKUP_DIR -name "backup-*.tar.gz" -mtime +7 -delete

# Clean temporary files
rm -rf $BACKUP_DIR/chromadb-$DATE
```

Schedule with cron:

```bash
# Edit crontab
crontab -e

# Add daily backup at 2 AM
0 2 * * * /home/emailapp/backup.sh >> /home/emailapp/logs/backup.log 2>&1
```

### 2. Configuration Backup

```bash
# Backup .env files
cp /home/emailapp/email-management-system/backend/.env.production \
   /home/emailapp/backups/env-backend-$(date +%Y%m%d).bak

# Backup Nginx config
cp /etc/nginx/sites-available/email-app \
   /home/emailapp/backups/nginx-$(date +%Y%m%d).bak
```

## 🐛 Troubleshooting

### Common Issues

#### 1. Backend won't start

```bash
# Check logs
pm2 logs email-backend --err

# Check port
sudo lsof -i :4000

# Restart
pm2 restart email-backend
```

#### 2. Elasticsearch not connecting

```bash
# Check status
docker ps | grep elasticsearch

# Check logs
docker logs elasticsearch

# Restart
docker restart elasticsearch
```

#### 3. Out of memory

```bash
# Check memory
free -h

# Increase swap
sudo fallocate -l 4G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
```

#### 4. SSL certificate issues

```bash
# Renew certificates
sudo certbot renew --force-renewal

# Check certificate
openssl s_client -connect yourdomain.com:443
```

### Health Checks

```bash
# Backend health
curl https://api.yourdomain.com/health

# Elasticsearch health
curl -u elastic:password http://localhost:9200/_cluster/health

# ChromaDB health
curl http://localhost:8000/api/v1/heartbeat
```

## 🔄 Updates & Maintenance

### Update Application

```bash
# Pull latest code
cd /home/emailapp/email-management-system
git pull origin main

# Backend
cd backend
pnpm install --prod
pnpm build
pm2 restart email-backend

# Frontend
cd ../frontend
pnpm install
pnpm build
```

### Update Docker Services

```bash
# Pull latest images
docker-compose pull

# Restart services
docker-compose up -d
```

## 📝 Summary

Your production deployment should now be:

✅ **Secure**: HTTPS, firewall, security headers  
✅ **Scalable**: PM2 cluster mode, Docker  
✅ **Monitored**: Logs, health checks, alerts  
✅ **Backed up**: Daily backups, retention policy  
✅ **Optimized**: Tuned for performance  
✅ **Maintained**: Update procedures documented  

---

**Next Steps:**
1. Set up monitoring alerts (UptimeRobot, Pingdom)
2. Configure CI/CD pipeline (GitHub Actions)
3. Add database replication for high availability
4. Implement load balancing for horizontal scaling

For support: contact@yourdomain.com

