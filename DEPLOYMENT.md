# BBA Services Platform - Deployment Guide

This document provides comprehensive instructions for deploying the BBA Services tax preparation and business intelligence platform to production.

## Table of Contents

1. [System Requirements](#system-requirements)
2. [Environment Setup](#environment-setup)
3. [Database Configuration](#database-configuration)
4. [Application Deployment](#application-deployment)
5. [Post-Deployment Verification](#post-deployment-verification)
6. [Monitoring & Maintenance](#monitoring--maintenance)
7. [Troubleshooting](#troubleshooting)

---

## System Requirements

### Server Requirements
- **Node.js**: v22.13.0 or higher
- **Database**: MySQL 8.0+ or TiDB (cloud-native MySQL-compatible database)
- **Memory**: Minimum 2GB RAM (4GB recommended for production)
- **Storage**: Minimum 20GB (expandable based on document storage needs)
- **Operating System**: Ubuntu 22.04 LTS or similar Linux distribution

### Network Requirements
- **HTTPS**: SSL/TLS certificate required for production
- **Ports**: 
  - Port 3000 for application server (or custom port)
  - Port 3306 for MySQL database (if self-hosted)
- **Domain**: Custom domain configured with DNS A/CNAME records

---

## Environment Setup

### 1. Clone the Repository

```bash
git clone https://github.com/your-org/bba-services-platform.git
cd bba-services-platform
```

### 2. Install Dependencies

```bash
# Install Node.js dependencies
pnpm install

# Or using npm
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root with the following variables:

```bash
# Database Configuration
DATABASE_URL=mysql://username:password@host:3306/database_name

# Authentication (Manus OAuth - already configured)
JWT_SECRET=your-jwt-secret-key-here
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://login.manus.im
VITE_APP_ID=your-app-id

# Application Settings
NODE_ENV=production
PORT=3000
VITE_APP_TITLE="BBA Services"
VITE_APP_LOGO="/bba-services-logo.png"

# Owner Information
OWNER_OPEN_ID=owner-open-id
OWNER_NAME="BBA Services Admin"

# Built-in API Services (Manus Platform)
BUILT_IN_FORGE_API_URL=https://api.manus.im
BUILT_IN_FORGE_API_KEY=your-api-key
VITE_FRONTEND_FORGE_API_KEY=your-frontend-api-key
VITE_FRONTEND_FORGE_API_URL=https://api.manus.im

# Analytics (Optional)
VITE_ANALYTICS_ENDPOINT=https://analytics.example.com
VITE_ANALYTICS_WEBSITE_ID=your-website-id

# Future Integrations (To be configured)
# AWS_ACCESS_KEY_ID=your-aws-key
# AWS_SECRET_ACCESS_KEY=your-aws-secret
# AWS_REGION=us-east-1
# PLAID_CLIENT_ID=your-plaid-client-id
# PLAID_SECRET=your-plaid-secret
# PLAID_ENV=production
```

### 4. Database Migration

The platform uses Drizzle ORM for database management. Run migrations to set up the database schema:

```bash
# Generate migration files (if schema changes)
pnpm db:generate

# Push schema changes to database
pnpm db:push

# Or run migrations
pnpm db:migrate
```

---

## Database Configuration

### Database Schema Overview

The platform includes 15+ tables:

**Core Tables:**
- `users` - User accounts and authentication
- `clients` - Individual and business clients
- `documents` - Uploaded tax documents
- `tax_returns` - Tax return records
- `tax_forms` - Tax form data storage

**Bookkeeping Tables:**
- `accounts` - Chart of accounts
- `bookkeeping_transactions` - Financial transactions
- `bank_connections` - Bank sync connections
- `reconciliations` - Bank reconciliation records

**Intelligence Tables:**
- `kpi_snapshots` - Financial KPI calculations
- `cash_flow_forecasts` - Cash flow projections
- `ai_learning_data` - AI categorization learning

### Database Indexes

Ensure the following indexes are created for optimal performance:

```sql
-- Client lookup indexes
CREATE INDEX idx_clients_user_id ON clients(user_id);
CREATE INDEX idx_clients_email ON clients(email);
CREATE INDEX idx_clients_ssn ON clients(ssn);
CREATE INDEX idx_clients_ein ON clients(ein);

-- Document processing indexes
CREATE INDEX idx_documents_user_id ON documents(user_id);
CREATE INDEX idx_documents_client_id ON documents(client_id);
CREATE INDEX idx_documents_status ON documents(status);

-- Transaction indexes
CREATE INDEX idx_transactions_client_id ON bookkeeping_transactions(client_id);
CREATE INDEX idx_transactions_date ON bookkeeping_transactions(transaction_date);
CREATE INDEX idx_transactions_category ON bookkeeping_transactions(category);

-- KPI indexes
CREATE INDEX idx_kpi_client_date ON kpi_snapshots(client_id, snapshot_date);
```

### Database Backup

Set up automated daily backups:

```bash
# Example backup script (save as backup.sh)
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
mysqldump -u username -p password database_name > backup_$DATE.sql
# Upload to S3 or backup storage
aws s3 cp backup_$DATE.sql s3://your-backup-bucket/
```

---

## Application Deployment

### Option 1: Manus Platform (Recommended)

The platform is already configured for Manus hosting with built-in features:

1. **Create Checkpoint**: Save a checkpoint in the Manus UI
2. **Click Publish**: Use the Publish button in the Management UI
3. **Configure Domain**: Set up custom domain in Settings → Domains
4. **Done**: Platform is live with automatic SSL and CDN

### Option 2: Self-Hosted Deployment

#### Using PM2 (Process Manager)

```bash
# Install PM2 globally
npm install -g pm2

# Build the application
pnpm build

# Start with PM2
pm2 start npm --name "bba-services" -- start

# Save PM2 configuration
pm2 save

# Set up PM2 to start on system boot
pm2 startup
```

#### Using Docker

```dockerfile
# Dockerfile
FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --production

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

```bash
# Build and run Docker container
docker build -t bba-services .
docker run -d -p 3000:3000 --env-file .env bba-services
```

#### Using Nginx Reverse Proxy

```nginx
# /etc/nginx/sites-available/bba-services
server {
    listen 80;
    server_name bbaservices.com www.bbaservices.com;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

---

## Post-Deployment Verification

### 1. Health Checks

Verify the application is running:

```bash
# Check application status
curl https://your-domain.com/api/health

# Check database connection
curl https://your-domain.com/api/trpc/system.health
```

### 2. Functional Testing

Test critical user flows:

1. **Authentication**: Log in with test account
2. **Client Creation**: Create a new client
3. **Document Upload**: Upload a test document
4. **Bookkeeping**: Add a transaction
5. **KPI Calculation**: Verify dashboard shows KPIs
6. **Reports**: Generate a financial report

### 3. Performance Testing

```bash
# Install Apache Bench
sudo apt-get install apache2-utils

# Run load test (100 requests, 10 concurrent)
ab -n 100 -c 10 https://your-domain.com/
```

---

## Monitoring & Maintenance

### Application Monitoring

**Recommended Tools:**
- **Sentry**: Error tracking and performance monitoring
- **New Relic**: Application performance monitoring
- **Datadog**: Infrastructure and application monitoring

**Key Metrics to Monitor:**
- Response time (target: < 200ms for API calls)
- Error rate (target: < 0.1%)
- Database query performance
- Memory usage
- CPU usage

### Log Management

```bash
# View application logs with PM2
pm2 logs bba-services

# View last 100 lines
pm2 logs bba-services --lines 100

# Clear logs
pm2 flush
```

### Database Maintenance

```bash
# Optimize tables monthly
mysqlcheck -o database_name -u username -p

# Analyze tables for query optimization
mysqlcheck -a database_name -u username -p

# Check for table corruption
mysqlcheck -c database_name -u username -p
```

---

## Troubleshooting

### Common Issues

#### 1. Database Connection Errors

**Symptom**: "Database not available" errors

**Solution**:
```bash
# Check database connection
mysql -u username -p -h host -e "SELECT 1"

# Verify DATABASE_URL in .env
# Ensure database user has proper permissions
GRANT ALL PRIVILEGES ON database_name.* TO 'username'@'%';
FLUSH PRIVILEGES;
```

#### 2. High Memory Usage

**Symptom**: Application crashes or slow performance

**Solution**:
```bash
# Increase Node.js memory limit
NODE_OPTIONS="--max-old-space-size=4096" npm start

# Or in PM2
pm2 start npm --name "bba-services" --node-args="--max-old-space-size=4096" -- start
```

#### 3. KPIs Not Calculating

**Symptom**: Dashboard shows no KPI data

**Solution**:
1. Ensure client has bookkeeping transactions
2. Manually trigger KPI calculation from Bookkeeping page
3. Check logs for calculation errors
4. Verify database has `kpi_snapshots` table

#### 4. File Upload Failures

**Symptom**: Documents fail to upload

**Solution**:
```bash
# Check file upload size limits in nginx
client_max_body_size 50M;

# Verify S3 credentials are configured
# Check BUILT_IN_FORGE_API_KEY in .env
```

---

## Security Checklist

- [ ] SSL/TLS certificate installed and configured
- [ ] Environment variables secured (not in version control)
- [ ] Database credentials rotated regularly
- [ ] Firewall configured to allow only necessary ports
- [ ] Regular security updates applied
- [ ] User authentication tested and working
- [ ] API rate limiting configured
- [ ] CORS properly configured
- [ ] SQL injection protection verified
- [ ] XSS protection enabled

---

## Support & Contact

For technical support or deployment assistance:

- **Email**: support@bbaservices.com
- **Phone**: (123) 456-7890
- **Documentation**: https://docs.bbaservices.com

---

## Changelog

### Version 1.0.0 (Current)
- Initial production release
- Complete client and document management
- Bookkeeping with transaction tracking
- 7 KPI dashboard metrics
- Financial reports and insights
- BBA Services branding integration

### Upcoming Features
- AI-powered transaction categorization
- Bank sync with Plaid integration
- Real OCR with AWS Textract
- Client portal
- Mobile app
