import cron from 'node-cron'
import { runSync } from './sync.js'
import logger from '../middleware/logger.js'

// Schedule data sync every 6 hours
const syncSchedule = '0 */6 * * *' // Every 6 hours at minute 0

// Schedule health check every hour
const healthCheckSchedule = '0 * * * *' // Every hour

// Data sync job
cron.schedule(syncSchedule, async () => {
  logger.info('Starting scheduled data sync...')
  try {
    await runSync()
    logger.info('Scheduled data sync completed successfully')
  } catch (error) {
    logger.error('Scheduled data sync failed:', error)
  }
}, {
  scheduled: true,
  timezone: 'Asia/Kolkata'
})

// Health check job
cron.schedule(healthCheckSchedule, async () => {
  logger.info('Performing health check...')
  try {
    // Check database connection
    const mongoose = await import('mongoose')
    if (mongoose.connection.readyState === 1) {
      logger.info('Database connection: OK')
    } else {
      logger.warn('Database connection: FAILED')
    }
    
    // Check Redis connection
    const { createClient } = await import('redis')
    const redis = createClient({ url: process.env.REDIS_URL || 'redis://localhost:6379' })
    
    try {
      await redis.connect()
      await redis.ping()
      logger.info('Redis connection: OK')
      await redis.disconnect()
    } catch (error) {
      logger.warn('Redis connection: FAILED')
    }
  } catch (error) {
    logger.error('Health check failed:', error)
  }
}, {
  scheduled: true,
  timezone: 'Asia/Kolkata'
})

logger.info('Scheduler started with timezone: Asia/Kolkata')
logger.info(`Data sync scheduled: ${syncSchedule}`)
logger.info(`Health check scheduled: ${healthCheckSchedule}`)

export default {
  syncSchedule,
  healthCheckSchedule
}



