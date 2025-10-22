import cacheService from '../src/services/CacheService.js';
import { Company, Review, Job } from '../src/models/index.js';

describe('Cache Service', () => {
  beforeEach(async () => {
    // Clear cache before each test
    await cacheService.client.flushall();
  });

  describe('Basic Cache Operations', () => {
    it('should set and get a value', async () => {
      const key = 'test:key';
      const value = { test: 'data' };

      await cacheService.set(key, value);
      const cached = await cacheService.get(key);

      expect(cached).toEqual(value);
    });

    it('should handle TTL correctly', async () => {
      const key = 'test:ttl';
      const value = { test: 'ttl' };

      await cacheService.set(key, value, 1); // 1 second TTL
      
      const immediate = await cacheService.get(key);
      expect(immediate).toEqual(value);

      // Wait for TTL to expire
      await new Promise(resolve => setTimeout(resolve, 1100));
      
      const expired = await cacheService.get(key);
      expect(expired).toBeNull();
    });

    it('should delete a value', async () => {
      const key = 'test:delete';
      const value = { test: 'delete' };

      await cacheService.set(key, value);
      await cacheService.del(key);
      
      const cached = await cacheService.get(key);
      expect(cached).toBeNull();
    });

    it('should clear by pattern', async () => {
      await Promise.all([
        cacheService.set('test:pattern:1', { data: 1 }),
        cacheService.set('test:pattern:2', { data: 2 }),
        cacheService.set('other:key', { data: 3 })
      ]);

      await cacheService.clearByPattern('test:pattern:*');

      const [pattern1, pattern2, other] = await Promise.all([
        cacheService.get('test:pattern:1'),
        cacheService.get('test:pattern:2'),
        cacheService.get('other:key')
      ]);

      expect(pattern1).toBeNull();
      expect(pattern2).toBeNull();
      expect(other).toEqual({ data: 3 });
    });
  });

  describe('Cache Key Generation', () => {
    it('should generate correct company key', () => {
      const key = cacheService.companyKey('123');
      expect(key).toBe('company:123');
    });

    it('should generate correct reviews key', () => {
      const key = cacheService.reviewsKey('123', 2);
      expect(key).toBe('reviews:company:123:page:2');
    });

    it('should generate correct user key', () => {
      const key = cacheService.userKey('123');
      expect(key).toBe('user:123');
    });

    it('should generate correct jobs key with filters', () => {
      const filters = {
        location: 'New York',
        type: 'full-time'
      };
      const key = cacheService.jobsKey(filters);
      expect(key).toBe('jobs:location:New York:type:full-time');
    });
  });

  describe('Cache Invalidation', () => {
    it('should invalidate company cache', async () => {
      const companyId = '123';
      await Promise.all([
        cacheService.set(cacheService.companyKey(companyId), { name: 'Test' }),
        cacheService.set(cacheService.reviewsKey(companyId), [{ id: 1 }])
      ]);

      await cacheService.invalidateCompany(companyId);

      const [company, reviews] = await Promise.all([
        cacheService.get(cacheService.companyKey(companyId)),
        cacheService.get(cacheService.reviewsKey(companyId))
      ]);

      expect(company).toBeNull();
      expect(reviews).toBeNull();
    });

    it('should invalidate reviews cache', async () => {
      const companyId = '123';
      await Promise.all([
        cacheService.set(cacheService.reviewsKey(companyId), [{ id: 1 }]),
        cacheService.set(cacheService.reviewsKey(companyId, 2), [{ id: 2 }])
      ]);

      await cacheService.invalidateReviews(companyId);

      const [page1, page2] = await Promise.all([
        cacheService.get(cacheService.reviewsKey(companyId)),
        cacheService.get(cacheService.reviewsKey(companyId, 2))
      ]);

      expect(page1).toBeNull();
      expect(page2).toBeNull();
    });
  });

  describe('Cache Integration', () => {
    let company, review, job;

    beforeEach(async () => {
      company = await Company.create({
        name: 'Cache Test Company',
        industry: 'Technology'
      });

      review = await Review.create({
        companyId: company.id,
        title: 'Cache Test Review',
        content: 'Test content',
        rating: 4
      });

      job = await Job.create({
        companyId: company.id,
        title: 'Cache Test Job',
        description: 'Test description'
      });
    });

    it('should cache and invalidate company data correctly', async () => {
      // Cache company data
      await cacheService.set(
        cacheService.companyKey(company.id),
        company.toJSON()
      );

      // Verify cached data
      const cached = await cacheService.get(cacheService.companyKey(company.id));
      expect(cached.name).toBe('Cache Test Company');

      // Update company
      await company.update({ name: 'Updated Company' });
      await cacheService.invalidateCompany(company.id);

      // Verify cache is invalidated
      const invalidated = await cacheService.get(cacheService.companyKey(company.id));
      expect(invalidated).toBeNull();
    });

    it('should handle getOrSet pattern correctly', async () => {
      const key = `test:company:${company.id}`;
      const callback = async () => company.toJSON();

      // First call should execute callback
      const first = await cacheService.getOrSet(key, callback);
      expect(first.name).toBe('Cache Test Company');

      // Second call should return cached value
      const second = await cacheService.getOrSet(key, callback);
      expect(second).toEqual(first);

      // After invalidation, should execute callback again
      await cacheService.del(key);
      const third = await cacheService.getOrSet(key, callback);
      expect(third.name).toBe('Cache Test Company');
    });
  });
});