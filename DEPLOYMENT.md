# MGNREGA Dashboard - Deployment Guide

## 🚀 Production Deployment

### Prerequisites

1. **Server Requirements**
   - Ubuntu 20.04+ or CentOS 8+
   - 4GB RAM minimum (8GB recommended)
   - 50GB storage minimum
   - Docker and Docker Compose installed

2. **Domain Setup** (Optional)
   - Domain name pointing to your server
   - SSL certificate (Let's Encrypt recommended)

### Step 1: Server Setup

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/download/v2.20.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Logout and login again
exit
```

### Step 2: Application Deployment

```bash
# Clone repository
git clone <your-repo-url>
cd MGNREGA_App

# Configure environment
cp backend/env.example .env
nano .env  # Edit with your configuration

# Deploy application
chmod +x deploy.sh
./deploy.sh
```

### Step 3: Configuration

#### Environment Variables (.env)

```bash
# Database Configuration
MONGODB_URI=mongodb://admin:password123@mongo:27017/mgnrega?authSource=admin
REDIS_URL=redis://redis:6379

# API Configuration
NODE_ENV=production
PORT=3000
FRONTEND_URL=http://your-domain.com

# Data.gov.in API Configuration
DATA_GOV_API_KEY=your_actual_api_key_here
MGNREGA_RESOURCE_ID=your_actual_resource_id_here

# Security
ADMIN_IPS=your.server.ip,127.0.0.1

# Logging
LOG_LEVEL=info
```

#### SSL Configuration (Optional)

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx -y

# Get SSL certificate
sudo certbot --nginx -d your-domain.com

# Update nginx configuration for HTTPS
# Edit nginx/default.conf to uncomment HTTPS section
```

### Step 4: Initial Data Sync

```bash
# Run initial data sync
docker-compose exec backend node src/workers/sync.js

# Check sync status
docker-compose logs sync-worker
```

### Step 5: Monitoring Setup

```bash
# View logs
docker-compose logs -f

# Check service status
docker-compose ps

# Monitor resources
docker stats
```

## 🔧 Maintenance

### Regular Tasks

1. **Data Sync** (Automatic every 6 hours)
   ```bash
   # Manual sync if needed
   docker-compose exec backend node src/workers/sync.js
   ```

2. **Cache Management**
   ```bash
   # Clear cache if needed
   curl -X POST http://your-domain.com/api/admin/cache/clear
   ```

3. **Database Backup**
   ```bash
   # Backup database
   docker-compose exec mongo mongodump --out /backup
   
   # Restore database
   docker-compose exec mongo mongorestore /backup
   ```

4. **Log Rotation**
   ```bash
   # Clean old logs
   docker-compose exec backend find /app/logs -name "*.log" -mtime +30 -delete
   ```

### Updates

```bash
# Update application
git pull origin main
docker-compose build --no-cache
docker-compose up -d

# Update specific service
docker-compose pull backend
docker-compose up -d backend
```

### Scaling

For high traffic:

1. **Load Balancer**
   ```bash
   # Use multiple backend instances
   docker-compose up -d --scale backend=3
   ```

2. **Database Optimization**
   ```bash
   # Add database indexes
   docker-compose exec mongo mongosh
   use mgnrega
   db.metrics.createIndex({ "districtCode": 1, "year": 1, "month": 1 })
   ```

3. **CDN Setup**
   - Use CloudFlare for static assets
   - Configure caching rules
   - Enable compression

## 🛡️ Security Hardening

### Firewall Configuration

```bash
# Configure UFW
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

### SSL/TLS Configuration

```bash
# Generate strong SSL configuration
openssl dhparam -out nginx/ssl/dhparam.pem 2048

# Update nginx configuration with SSL
# See nginx/default.conf for HTTPS configuration
```

### Database Security

```bash
# Change default passwords
docker-compose exec mongo mongosh
use admin
db.changeUserPassword("admin", "your_strong_password")

# Enable authentication
# Update MONGODB_URI in .env file
```

## 📊 Monitoring & Alerting

### Health Checks

```bash
# Application health
curl http://your-domain.com/health

# Detailed health check
curl http://your-domain.com/api/admin/health/detailed

# Database status
curl http://your-domain.com/api/admin/status
```

### Log Monitoring

```bash
# Real-time logs
docker-compose logs -f

# Error logs only
docker-compose logs -f | grep ERROR

# Performance monitoring
docker stats --no-stream
```

### Alerting Setup

1. **Uptime Monitoring**
   - Use UptimeRobot or similar service
   - Monitor http://your-domain.com/health
   - Set up email/SMS alerts

2. **Error Monitoring**
   - Monitor application logs
   - Set up alerts for high error rates
   - Monitor database connection

3. **Performance Monitoring**
   - Monitor response times
   - Track memory usage
   - Monitor disk space

## 🚨 Troubleshooting

### Common Issues

1. **Services Not Starting**
   ```bash
   # Check logs
   docker-compose logs [service-name]
   
   # Restart services
   docker-compose restart [service-name]
   ```

2. **Database Connection Issues**
   ```bash
   # Check MongoDB status
   docker-compose exec mongo mongosh --eval "db.runCommand('ping')"
   
   # Check connection string
   echo $MONGODB_URI
   ```

3. **Cache Issues**
   ```bash
   # Check Redis status
   docker-compose exec redis redis-cli ping
   
   # Clear cache
   curl -X POST http://your-domain.com/api/admin/cache/clear
   ```

4. **API Rate Limiting**
   ```bash
   # Check rate limit headers
   curl -I http://your-domain.com/api/districts
   
   # Adjust rate limits in nginx configuration
   ```

### Performance Issues

1. **Slow Response Times**
   - Check database indexes
   - Monitor cache hit rates
   - Check server resources

2. **High Memory Usage**
   - Monitor container memory
   - Check for memory leaks
   - Restart services if needed

3. **Database Performance**
   - Check query performance
   - Add missing indexes
   - Monitor connection pool

## 📈 Scaling for High Traffic

### Horizontal Scaling

```bash
# Scale backend services
docker-compose up -d --scale backend=3

# Use load balancer
# Configure nginx for load balancing
```

### Database Scaling

```bash
# Use MongoDB replica set
# Configure read replicas
# Implement database sharding
```

### CDN Integration

```bash
# Use CloudFlare or similar
# Configure static asset caching
# Enable compression
```

## 🔄 Backup & Recovery

### Database Backup

```bash
# Automated backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
docker-compose exec mongo mongodump --out /backup/backup_$DATE
```

### Application Backup

```bash
# Backup application data
tar -czf mgnrega_backup_$(date +%Y%m%d).tar.gz \
  --exclude=node_modules \
  --exclude=.git \
  .
```

### Recovery Procedures

```bash
# Restore database
docker-compose exec mongo mongorestore /backup/backup_20240101_120000

# Restore application
tar -xzf mgnrega_backup_20240101.tar.gz
docker-compose up -d
```

## 📞 Support

- **Documentation**: README.md
- **Issues**: GitHub Issues
- **Community**: GitHub Discussions
- **Emergency**: Create urgent issue with "urgent" label

---

**Happy Deploying! 🚀**

*हमारी आवाज़, हमारे अधिकार - Our Voice, Our Rights*



