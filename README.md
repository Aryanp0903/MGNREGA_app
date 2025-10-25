# MGNREGA Dashboard - हमारी आवाज़, हमारे अधिकार

A citizen-friendly dashboard for accessing MGNREGA district and state performance data. Built specifically for rural India with simple, accessible design and multilingual support.

## 🌟 Features

### For Rural Citizens
- **Simple Interface**: Large buttons, clear text, and intuitive navigation
- **Multilingual Support**: Hindi and English interface
- **Location Detection**: Automatically detect your district using GPS
- **Visual Data**: Charts and graphs instead of complex tables
- **Mobile-First**: Optimized for mobile devices and low-bandwidth connections

### Technical Features
- **Real-time Data**: Live data from data.gov.in API
- **Caching**: Redis-based caching for better performance
- **Production Ready**: Docker containerization, monitoring, and security
- **Scalable**: Built to handle millions of users across India
- **Offline Support**: Cached data works even when API is down

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend API   │    │   Database      │
│   (React)       │◄──►│   (Node.js)     │◄──►│   (MongoDB)     │
│   Port: 3001    │    │   Port: 3000    │    │   Port: 27017   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Nginx Proxy   │    │   Redis Cache  │    │   Data Sync     │
│   Port: 80/443  │    │   Port: 6379   │    │   (Cron Jobs)   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🚀 Quick Start

### Prerequisites
- Docker and Docker Compose
- Node.js 18+ (for development)
- MongoDB (for development)
- Redis (for development)

### Production Deployment

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd MGNREGA_App
   ```

2. **Configure environment variables**
   ```bash
   cp backend/env.example .env
   # Edit .env with your API keys and configuration
   ```

3. **Deploy with Docker**
   ```bash
   chmod +x deploy.sh
   ./deploy.sh
   ```

4. **Access the application**
   - Frontend: http://localhost
   - API: http://localhost/api
   - Health Check: http://localhost/health

### Development Setup

1. **Backend Setup**
   ```bash
   cd backend
   npm install
   npm run dev
   ```

2. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

3. **Database Setup**
   ```bash
   # Start MongoDB and Redis
   docker-compose up mongo redis -d
   
   # Run data sync
   npm run sync
   ```

## 📊 Data Sources

- **Primary**: data.gov.in MGNREGA API
- **Location**: BigDataCloud Reverse Geocoding API
- **Caching**: Redis for performance optimization
- **Storage**: MongoDB for data persistence

## 🔧 Configuration

### Environment Variables

```bash
# Database
MONGODB_URI=mongodb://localhost:27017/mgnrega
REDIS_URL=redis://localhost:6379

# API Configuration
NODE_ENV=production
PORT=3000
FRONTEND_URL=http://localhost:3001

# Data.gov.in API
DATA_GOV_API_KEY=your_api_key_here
MGNREGA_RESOURCE_ID=your_resource_id_here

# Security
ADMIN_IPS=127.0.0.1,192.168.1.100
```

### API Endpoints

#### Public Endpoints
- `GET /api/districts` - Get all districts
- `GET /api/districts/search?q=query` - Search districts
- `GET /api/districts/:code/performance` - District performance
- `GET /api/districts/:code/compare` - District vs state comparison
- `GET /api/states` - Get all states
- `GET /api/states/:code/performance` - State performance

#### Admin Endpoints
- `GET /api/admin/status` - System status
- `POST /api/admin/sync` - Trigger data sync
- `POST /api/admin/cache/clear` - Clear cache
- `GET /api/admin/health/detailed` - Detailed health check

## 🛡️ Security Features

- **Rate Limiting**: API and search endpoint rate limiting
- **Input Validation**: Sanitized inputs and parameters
- **CORS Protection**: Configured for specific origins
- **Security Headers**: Helmet.js for security headers
- **Admin Protection**: IP whitelisting for admin endpoints

## 📱 Mobile Optimization

- **Responsive Design**: Works on all screen sizes
- **Touch-Friendly**: Large buttons and touch targets
- **Offline Support**: Cached data works offline
- **Low Bandwidth**: Optimized for slow connections
- **PWA Ready**: Progressive Web App features

## 🌐 Multilingual Support

- **Hindi Interface**: Complete Hindi translation
- **Font Optimization**: Proper Devanagari font rendering
- **Cultural Adaptation**: India-specific design patterns
- **Accessibility**: Screen reader support

## 📈 Performance Features

- **Redis Caching**: 5-minute to 10-minute cache TTL
- **Database Indexing**: Optimized MongoDB indexes
- **CDN Ready**: Static asset optimization
- **Compression**: Gzip compression enabled
- **Connection Pooling**: Database connection optimization

## 🔍 Monitoring & Logging

- **Health Checks**: Automated health monitoring
- **Logging**: Winston-based structured logging
- **Metrics**: Performance and usage metrics
- **Alerts**: Error and performance alerts
- **Dashboard**: Admin monitoring dashboard

## 🚀 Deployment Options

### VPS/Cloud Deployment
1. **DigitalOcean/AWS/GCP**: Use the provided Docker setup
2. **Domain Setup**: Configure your domain with SSL
3. **Load Balancing**: Use multiple instances for scaling
4. **CDN**: Add CloudFlare for global performance

### Local Development
1. **Docker Compose**: Full stack with one command
2. **Individual Services**: Run services separately
3. **Hot Reload**: Development with auto-reload
4. **Debug Mode**: Enhanced logging and debugging

## 📊 Data Sync

The application automatically syncs data from data.gov.in:

- **Frequency**: Every 6 hours
- **Retry Logic**: 4 retries with exponential backoff
- **Error Handling**: Graceful failure and recovery
- **Monitoring**: Sync status and error logging
- **Manual Trigger**: Admin endpoint for manual sync

## 🎯 Target Users

- **Rural Citizens**: Primary users in rural India
- **Government Officials**: District and state administrators
- **Researchers**: Academic and policy researchers
- **Journalists**: Data-driven reporting
- **NGOs**: Development organizations

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- **Data.gov.in**: For providing the MGNREGA API
- **BigDataCloud**: For reverse geocoding services
- **Rural India**: For inspiration and user feedback
- **Open Source Community**: For the amazing tools and libraries

## 📞 Support

- **Technical Issues**: Create an issue on GitHub
- **Data Questions**: Contact data.gov.in support
- **Feature Requests**: Submit via GitHub issues
- **General Questions**: Check the documentation

## 🔮 Future Enhancements

- **Voice Interface**: Hindi voice commands
- **SMS Integration**: SMS-based data access
- **WhatsApp Bot**: WhatsApp integration
- **Offline App**: Native mobile app
- **AI Insights**: Machine learning predictions
- **Social Features**: Community discussions
- **Gamification**: Engagement features
- **Multi-language**: More regional languages

---

**Built with ❤️ for Rural India**

*हमारी आवाज़, हमारे अधिकार - Our Voice, Our Rights*