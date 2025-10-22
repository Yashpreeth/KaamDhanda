import Redis from 'ioredis';

class CacheService {
  constructor() {
    this.client = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
    this.defaultTTL = 3600; // 1 hour in seconds
  }

  // Set a value in cache
  async set(key, value, ttl = this.defaultTTL) {
    try {
      const stringValue = JSON.stringify(value);
      if (ttl === 0) {
        await this.client.set(key, stringValue);
      } else {
        await this.client.setex(key, ttl, stringValue);
      }
      return true;
    } catch (error) {
      console.error('Cache set error:', error);
      return false;
    }
  }

  // Get a value from cache
  async get(key) {
    try {
      const value = await this.client.get(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error('Cache get error:', error);
      return null;
    }
  }

  // Delete a value from cache
  async del(key) {
    try {
      await this.client.del(key);
      return true;
    } catch (error) {
      console.error('Cache delete error:', error);
      return false;
    }
  }

  // Clear cache by pattern
  async clearByPattern(pattern) {
    try {
      const keys = await this.client.keys(pattern);
      if (keys.length > 0) {
        await this.client.del(...keys);
      }
      return true;
    } catch (error) {
      console.error('Cache clear error:', error);
      return false;
    }
  }

  // Cache key generators
  static companyKey(id) {
    return `company:${id}`;
  }

  static reviewsKey(companyId, page = 1) {
    return `reviews:company:${companyId}:page:${page}`;
  }

  static userKey(id) {
    return `user:${id}`;
  }

  static jobsKey(filters = {}) {
    const filterString = Object.entries(filters)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => `${key}:${value}`)
      .join(':');
    return `jobs:${filterString}`;
  }

  // Helper methods for common caching patterns
  async getOrSet(key, callback, ttl = this.defaultTTL) {
    try {
      const cached = await this.get(key);
      if (cached) {
        return cached;
      }

      const fresh = await callback();
      await this.set(key, fresh, ttl);
      return fresh;
    } catch (error) {
      console.error('Cache getOrSet error:', error);
      return await callback();
    }
  }

  // Invalidate related caches when data changes
  async invalidateCompany(companyId) {
    const patterns = [
      CacheService.companyKey(companyId),
      `reviews:company:${companyId}:*`,
      'companies:list:*'
    ];

    await Promise.all(patterns.map(pattern => this.clearByPattern(pattern)));
  }

  async invalidateReviews(companyId) {
    const patterns = [
      `reviews:company:${companyId}:*`,
      CacheService.companyKey(companyId)
    ];

    await Promise.all(patterns.map(pattern => this.clearByPattern(pattern)));
  }

  async invalidateJobs(companyId) {
    const patterns = [
      'jobs:*',
      CacheService.companyKey(companyId)
    ];

    await Promise.all(patterns.map(pattern => this.clearByPattern(pattern)));
  }
}

const cacheService = new CacheService();
export default cacheService;