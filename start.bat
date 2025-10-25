@echo off
REM MGNREGA App Startup Script for Windows
REM This script starts the MGNREGA dashboard application

echo 🚀 Starting MGNREGA Dashboard...

REM Check if Docker is running
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker is not running. Please start Docker first.
    pause
    exit /b 1
)

REM Check if .env file exists
if not exist .env (
    echo ⚠️  .env file not found. Creating from template...
    copy backend\env.example .env
    echo 📝 Please update .env file with your configuration before continuing.
    echo    Required: DATA_GOV_API_KEY, MGNREGA_RESOURCE_ID
    pause
    exit /b 1
)

REM Create necessary directories
if not exist backend\logs mkdir backend\logs
if not exist nginx\ssl mkdir nginx\ssl

echo 🔧 Starting services...

REM Start services
docker-compose up -d

echo ⏳ Waiting for services to initialize...
timeout /t 30 /nobreak >nul

echo 🔍 Checking service health...

REM Check if services are running
docker-compose ps

echo.
echo 🎉 MGNREGA Dashboard is now running!
echo.
echo 📊 Access URLs:
echo    🌐 Frontend: http://localhost
echo    🔧 Backend API: http://localhost/api
echo    ❤️  Health Check: http://localhost/health
echo    📊 Admin Panel: http://localhost/api/admin/status
echo.
echo 📝 Next Steps:
echo    1. Update .env file with your Data.gov.in API key
echo    2. Run initial data sync:
echo       docker-compose exec backend node src/workers/sync.js
echo    3. Monitor logs: docker-compose logs -f
echo.
echo 🔧 Useful Commands:
echo    View logs: docker-compose logs -f [service-name]
echo    Stop services: docker-compose down
echo    Restart services: docker-compose restart
echo    Update services: docker-compose pull ^&^& docker-compose up -d
echo.
echo 📚 Documentation: README.md
echo 🐛 Issues: Create an issue on GitHub
echo.
echo 🌟 Thank you for using MGNREGA Dashboard!
echo    हमारी आवाज़, हमारे अधिकार - Our Voice, Our Rights

pause



