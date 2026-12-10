// Create Redis connection configuration
export const redisConnection = {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
    username: process.env.REDIS_USERNAME,
    password: process.env.REDIS_PASSWORD,
    maxRetriesPerRequest: null, // BullMQ requires null for blocking commands
    retryStrategy: (times: number) => {
        const delay = Math.min(times * 1000, 5000);
        return delay;
    }
};
