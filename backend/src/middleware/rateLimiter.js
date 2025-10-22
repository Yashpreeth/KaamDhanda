import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import Redis from 'ioredis';

const redisClient = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

// Default rate limit settings
const defaultLimit = rateLimit({
  store: new RedisStore({
    client: redisClient,
    prefix: 'rl:default:'
  }),
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: {
    success: false,
    message: 'Too many requests, please try again later.'
  }
});

// Strict rate limit for auth endpoints
const authLimit = rateLimit({
  store: new RedisStore({
    client: redisClient,
    prefix: 'rl:auth:'
  }),
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // 5 attempts per hour
  message: {
    success: false,
    message: 'Too many login attempts, please try again later.'
  }
});

// Rate limit for review submission
const reviewLimit = rateLimit({
  store: new RedisStore({
    client: redisClient,
    prefix: 'rl:review:'
  }),
  windowMs: 24 * 60 * 60 * 1000, // 24 hours
  max: 5, // 5 reviews per day
  message: {
    success: false,
    message: 'Review limit reached for today.'
  }
});

// Rate limit for job posting
const jobPostLimit = rateLimit({
  store: new RedisStore({
    client: redisClient,
    prefix: 'rl:jobpost:'
  }),
  windowMs: 24 * 60 * 60 * 1000, // 24 hours
  max: 20, // 20 job posts per day
  message: {
    success: false,
    message: 'Job posting limit reached for today.'
  }
});

// Rate limit for appeals
const appealLimit = rateLimit({
  store: new RedisStore({
    client: redisClient,
    prefix: 'rl:appeal:'
  }),
  windowMs: 24 * 60 * 60 * 1000, // 24 hours
  max: 3, // 3 appeals per day
  message: {
    success: false,
    message: 'Appeal limit reached for today.'
  }
});

// Rate limit for job applications
const applicationLimit = rateLimit({
  store: new RedisStore({
    client: redisClient,
    prefix: 'rl:application:'
  }),
  windowMs: 24 * 60 * 60 * 1000, // 24 hours
  max: 50, // 50 applications per day
  message: {
    success: false,
    message: 'Application limit reached for today.'
  }
});

export {
  defaultLimit,
  authLimit,
  reviewLimit,
  jobPostLimit,
  appealLimit,
  applicationLimit
};