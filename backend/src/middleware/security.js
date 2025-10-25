import helmet from 'helmet'
import rateLimit from 'express-rate-limit'

// Security middleware configuration
export const securityConfig = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "https://api.data.gov.in", "https://api.bigdatacloud.net"],
      frameSrc: ["'none'"],
      objectSrc: ["'none'"],
      upgradeInsecureRequests: []
    }
  },
  crossOriginEmbedderPolicy: false,
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
})

// API rate limiting
export const apiRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again later.',
    retryAfter: '15 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    // Skip rate limiting for health checks
    return req.path === '/health'
  }
})

// Strict rate limiting for search endpoints
export const searchRateLimit = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 20, // limit each IP to 20 search requests per minute
  message: {
    success: false,
    message: 'Too many search requests, please try again later.',
    retryAfter: '1 minute'
  },
  standardHeaders: true,
  legacyHeaders: false
})

// Input validation middleware
export const validateInput = (req, res, next) => {
  // Sanitize query parameters
  const sanitizeString = (str) => {
    if (typeof str !== 'string') return str
    return str.replace(/[<>\"'%;()&+]/g, '')
  }

  // Sanitize all query parameters
  Object.keys(req.query).forEach(key => {
    if (typeof req.query[key] === 'string') {
      req.query[key] = sanitizeString(req.query[key])
    }
  })

  // Sanitize path parameters
  Object.keys(req.params).forEach(key => {
    if (typeof req.params[key] === 'string') {
      req.params[key] = sanitizeString(req.params[key])
    }
  })

  next()
}

// CORS configuration
export const corsConfig = {
  origin: function (origin, callback) {
    // Allow requests with no origin (mobile apps, curl, etc.)
    if (!origin) return callback(null, true)
    
    const allowedOrigins = [
      'http://localhost:3001',
      'http://localhost:3000',
      'http://localhost',
      process.env.FRONTEND_URL
    ].filter(Boolean)
    
    if (allowedOrigins.includes(origin)) {
      callback(null, true)
    } else {
      callback(new Error('Not allowed by CORS'))
    }
  },
  credentials: true,
  optionsSuccessStatus: 200
}

// Request size limiting
export const requestSizeLimit = (req, res, next) => {
  const maxSize = 10 * 1024 * 1024 // 10MB
  if (req.get('content-length') && parseInt(req.get('content-length')) > maxSize) {
    return res.status(413).json({
      success: false,
      message: 'Request entity too large'
    })
  }
  next()
}

// IP whitelist for admin endpoints (optional)
export const adminWhitelist = (req, res, next) => {
  const adminIPs = process.env.ADMIN_IPS?.split(',') || []
  const clientIP = req.ip || req.connection.remoteAddress
  
  if (adminIPs.length > 0 && !adminIPs.includes(clientIP)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied'
    })
  }
  
  next()
}



