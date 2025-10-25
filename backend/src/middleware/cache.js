import { createClient } from 'redis';

const redis = createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379'
});

redis.on('error', (err) => {
  console.warn('Redis connection error:', err.message);
});

// Connect to Redis (with fallback to memory cache)
let cache = new Map();
let redisConnected = false;

redis.connect().then(() => {
  redisConnected = true;
  console.log('Connected to Redis');
}).catch(() => {
  console.log('Using in-memory cache (Redis not available)');
});

export const cacheMiddleware = (ttl = 300) => {
  return async (req, res, next) => {
    const key = `cache:${req.originalUrl}`;
    
    try {
      let cached;
      
      if (redisConnected) {
        cached = await redis.get(key);
        if (cached) {
          return res.json(JSON.parse(cached));
        }
      } else {
        cached = cache.get(key);
        if (cached && Date.now() - cached.timestamp < ttl * 1000) {
          return res.json(cached.data);
        }
      }
      
      // Store original res.json
      const originalJson = res.json;
      
      res.json = function(data) {
        // Cache the response
        if (redisConnected) {
          redis.setEx(key, ttl, JSON.stringify(data));
        } else {
          cache.set(key, {
            data,
            timestamp: Date.now()
          });
          
          // Clean old entries from memory cache
          if (cache.size > 1000) {
            const now = Date.now();
            for (const [k, v] of cache.entries()) {
              if (now - v.timestamp > ttl * 1000) {
                cache.delete(k);
              }
            }
          }
        }
        
        // Call original json method
        originalJson.call(this, data);
      };
      
      next();
    } catch (error) {
      console.warn('Cache error:', error.message);
      next();
    }
  };
};

export const clearCache = async (pattern = '*') => {
  try {
    if (redisConnected) {
      const keys = await redis.keys(pattern);
      if (keys.length > 0) {
        await redis.del(keys);
      }
    } else {
      if (pattern === '*') {
        cache.clear();
      } else {
        const regex = new RegExp(pattern.replace('*', '.*'));
        for (const key of cache.keys()) {
          if (regex.test(key)) {
            cache.delete(key);
          }
        }
      }
    }
  } catch (error) {
    console.warn('Cache clear error:', error.message);
  }
};




