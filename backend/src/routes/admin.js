import express from 'express'
import { runSync } from '../workers/sync.js'
import { clearCache } from '../middleware/cache.js'
import { adminWhitelist } from '../middleware/security.js'
import { syncLimiter } from '../middleware/rateLimit.js'
import Metric from '../models/Metric.js'
import logger from '../middleware/logger.js'

const router = express.Router()

// Apply admin whitelist to all admin routes
router.use(adminWhitelist)

// Get system status
router.get('/status', async (req, res) => {
  try {
    const dbStats = await Metric.aggregate([
      {
        $group: {
          _id: null,
          totalRecords: { $sum: 1 },
          latestUpdate: { $max: '$updatedAt' },
          states: { $addToSet: '$stateCode' },
          districts: { $addToSet: '$districtCode' }
        }
      }
    ])

    const stats = dbStats[0] || {
      totalRecords: 0,
      latestUpdate: null,
      states: [],
      districts: []
    }

    res.json({
      success: true,
      data: {
        database: {
          totalRecords: stats.totalRecords,
          states: stats.states.length,
          districts: stats.districts.length,
          latestUpdate: stats.latestUpdate
        },
        system: {
          uptime: process.uptime(),
          memory: process.memoryUsage(),
          nodeVersion: process.version,
          platform: process.platform
        },
        timestamp: new Date().toISOString()
      }
    })
  } catch (error) {
    logger.error('Admin status check failed:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to get system status',
      error: error.message
    })
  }
})

// Trigger data sync
router.post('/sync', syncLimiter, async (req, res) => {
  try {
    const { stateCode, year } = req.body
    
    logger.info('Manual data sync triggered', { stateCode, year })
    
    // Run sync in background
    runSync({ stateCode, year }).then(() => {
      logger.info('Manual data sync completed')
    }).catch((error) => {
      logger.error('Manual data sync failed:', error)
    })
    
    res.json({
      success: true,
      message: 'Data sync started',
      data: { stateCode, year }
    })
  } catch (error) {
    logger.error('Failed to start data sync:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to start data sync',
      error: error.message
    })
  }
})

// Clear cache
router.post('/cache/clear', async (req, res) => {
  try {
    await clearCache()
    logger.info('Cache cleared manually')
    
    res.json({
      success: true,
      message: 'Cache cleared successfully'
    })
  } catch (error) {
    logger.error('Failed to clear cache:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to clear cache',
      error: error.message
    })
  }
})

// Get cache statistics
router.get('/cache/stats', async (req, res) => {
  try {
    // This would need to be implemented based on your cache implementation
    res.json({
      success: true,
      data: {
        message: 'Cache statistics not implemented',
        timestamp: new Date().toISOString()
      }
    })
  } catch (error) {
    logger.error('Failed to get cache stats:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to get cache statistics',
      error: error.message
    })
  }
})

// Get database statistics
router.get('/db/stats', async (req, res) => {
  try {
    const stats = await Metric.aggregate([
      {
        $group: {
          _id: null,
          totalRecords: { $sum: 1 },
          latestRecord: { $max: '$updatedAt' },
          oldestRecord: { $min: '$createdAt' },
          states: { $addToSet: '$stateCode' },
          districts: { $addToSet: '$districtCode' },
          years: { $addToSet: '$year' }
        }
      }
    ])

    const yearStats = await Metric.aggregate([
      {
        $group: {
          _id: '$year',
          count: { $sum: 1 },
          states: { $addToSet: '$stateCode' },
          districts: { $addToSet: '$districtCode' }
        }
      },
      { $sort: { _id: -1 } }
    ])

    res.json({
      success: true,
      data: {
        overview: stats[0] || {},
        byYear: yearStats,
        timestamp: new Date().toISOString()
      }
    })
  } catch (error) {
    logger.error('Failed to get database stats:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to get database statistics',
      error: error.message
    })
  }
})

// Health check with detailed information
router.get('/health/detailed', async (req, res) => {
  try {
    const health = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      services: {}
    }

    // Check database
    try {
      await Metric.findOne().limit(1)
      health.services.database = { status: 'healthy', message: 'Connected' }
    } catch (error) {
      health.services.database = { status: 'unhealthy', message: error.message }
      health.status = 'unhealthy'
    }

    // Check Redis (if available)
    try {
      const { createClient } = await import('redis')
      const redis = createClient({ url: process.env.REDIS_URL || 'redis://localhost:6379' })
      await redis.connect()
      await redis.ping()
      await redis.disconnect()
      health.services.redis = { status: 'healthy', message: 'Connected' }
    } catch (error) {
      health.services.redis = { status: 'unhealthy', message: error.message }
    }

    // System information
    health.system = {
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      nodeVersion: process.version,
      platform: process.platform
    }

    const statusCode = health.status === 'healthy' ? 200 : 503
    res.status(statusCode).json(health)
  } catch (error) {
    logger.error('Detailed health check failed:', error)
    res.status(503).json({
      status: 'unhealthy',
      message: 'Health check failed',
      error: error.message,
      timestamp: new Date().toISOString()
    })
  }
})

export default router



