#!/bin/bash

# MGNREGA App Deployment Script
# This script deploys the MGNREGA dashboard to a production server

set -e

echo "🚀 Starting MGNREGA App Deployment..."

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Create environment file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating environment file..."
    cat > .env << EOF
# Database Configuration
MONGODB_URI=mongodb://admin:password123@mongo:27017/mgnrega?authSource=admin
REDIS_URL=redis://redis:6379

# API Configuration
NODE_ENV=production
PORT=3000
FRONTEND_URL=http://localhost:3001

# Data.gov.in API Configuration
DATA_GOV_API_KEY=your_api_key_here
MGNREGA_RESOURCE_ID=your_resource_id_here

# Logging
LOG_LEVEL=info

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Cache TTL (seconds)
CACHE_TTL_DEFAULT=300
CACHE_TTL_DISTRICTS=600
CACHE_TTL_SEARCH=180
EOF
    echo "⚠️  Please update the .env file with your actual API keys and configuration."
fi

# Create logs directory
mkdir -p backend/logs
mkdir -p nginx/ssl

# Set proper permissions
chmod 755 backend/logs
chmod 755 nginx/ssl

echo "🔧 Building and starting services..."

# Build and start services
docker-compose down --remove-orphans
docker-compose build --no-cache
docker-compose up -d

echo "⏳ Waiting for services to start..."
sleep 30

# Check if services are running
echo "🔍 Checking service health..."

# Check MongoDB
if docker-compose exec -T mongo mongosh --eval "db.runCommand('ping')" > /dev/null 2>&1; then
    echo "✅ MongoDB is running"
else
    echo "❌ MongoDB is not responding"
    exit 1
fi

# Check Redis
if docker-compose exec -T redis redis-cli ping > /dev/null 2>&1; then
    echo "✅ Redis is running"
else
    echo "❌ Redis is not responding"
    exit 1
fi

# Check Backend
if curl -f http://localhost:3000/health > /dev/null 2>&1; then
    echo "✅ Backend API is running"
else
    echo "❌ Backend API is not responding"
    exit 1
fi

# Check Frontend
if curl -f http://localhost:3001 > /dev/null 2>&1; then
    echo "✅ Frontend is running"
else
    echo "❌ Frontend is not responding"
    exit 1
fi

# Check Nginx
if curl -f http://localhost > /dev/null 2>&1; then
    echo "✅ Nginx proxy is running"
else
    echo "❌ Nginx proxy is not responding"
    exit 1
fi

echo ""
echo "🎉 Deployment completed successfully!"
echo ""
echo "📊 Service URLs:"
echo "   Frontend: http://localhost"
echo "   Backend API: http://localhost/api"
echo "   Health Check: http://localhost/health"
echo ""
echo "📝 Next Steps:"
echo "   1. Update .env file with your Data.gov.in API key"
echo "   2. Run data sync: docker-compose exec sync-worker node src/workers/sync.js"
echo "   3. Monitor logs: docker-compose logs -f"
echo ""
echo "🔧 Useful Commands:"
echo "   View logs: docker-compose logs -f [service-name]"
echo "   Stop services: docker-compose down"
echo "   Restart services: docker-compose restart"
echo "   Update services: docker-compose pull && docker-compose up -d"
echo ""
echo "📚 For more information, check the README.md file"




