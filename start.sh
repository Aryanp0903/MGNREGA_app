#!/bin/bash

# MGNREGA App Startup Script
# This script starts the MGNREGA dashboard application

set -e

echo "🚀 Starting MGNREGA Dashboard..."

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker first."
    exit 1
fi

# Check if .env file exists
if [ ! -f .env ]; then
    echo "⚠️  .env file not found. Creating from template..."
    cp backend/env.example .env
    echo "📝 Please update .env file with your configuration before continuing."
    echo "   Required: DATA_GOV_API_KEY, MGNREGA_RESOURCE_ID"
    exit 1
fi

# Create necessary directories
mkdir -p backend/logs
mkdir -p nginx/ssl

# Set permissions
chmod 755 backend/logs
chmod 755 nginx/ssl

echo "🔧 Starting services..."

# Start services
docker-compose up -d

echo "⏳ Waiting for services to initialize..."
sleep 30

# Check service health
echo "🔍 Checking service health..."

# Function to check service health
check_service() {
    local service_name=$1
    local url=$2
    local max_attempts=10
    local attempt=1

    while [ $attempt -le $max_attempts ]; do
        if curl -f "$url" > /dev/null 2>&1; then
            echo "✅ $service_name is running"
            return 0
        fi
        echo "⏳ Waiting for $service_name... (attempt $attempt/$max_attempts)"
        sleep 5
        attempt=$((attempt + 1))
    done
    
    echo "❌ $service_name failed to start"
    return 1
}

# Check services
check_service "MongoDB" "http://localhost:27017" || exit 1
check_service "Redis" "http://localhost:6379" || exit 1
check_service "Backend API" "http://localhost:3000/health" || exit 1
check_service "Frontend" "http://localhost:3001" || exit 1
check_service "Nginx Proxy" "http://localhost" || exit 1

echo ""
echo "🎉 MGNREGA Dashboard is now running!"
echo ""
echo "📊 Access URLs:"
echo "   🌐 Frontend: http://localhost"
echo "   🔧 Backend API: http://localhost/api"
echo "   ❤️  Health Check: http://localhost/health"
echo "   📊 Admin Panel: http://localhost/api/admin/status"
echo ""
echo "📝 Next Steps:"
echo "   1. Update .env file with your Data.gov.in API key"
echo "   2. Run initial data sync:"
echo "      docker-compose exec backend node src/workers/sync.js"
echo "   3. Monitor logs: docker-compose logs -f"
echo ""
echo "🔧 Useful Commands:"
echo "   View logs: docker-compose logs -f [service-name]"
echo "   Stop services: docker-compose down"
echo "   Restart services: docker-compose restart"
echo "   Update services: docker-compose pull && docker-compose up -d"
echo ""
echo "📚 Documentation: README.md"
echo "🐛 Issues: Create an issue on GitHub"
echo ""
echo "🌟 Thank you for using MGNREGA Dashboard!"
echo "   हमारी आवाज़, हमारे अधिकार - Our Voice, Our Rights"



