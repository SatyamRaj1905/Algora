const {createClient} = require('redis');

const redisOptions = process.env.REDIS_URL
    ? { url: process.env.REDIS_URL }
    : {
        username: process.env.REDIS_USERNAME || 'default',
        password: process.env.REDIS_PASS,
        socket: {
            host: process.env.REDIS_HOST || '127.0.0.1',
            port: Number(process.env.REDIS_PORT) || 6379,
            tls: process.env.REDIS_TLS === 'true',
        },
    };

const redisClient = createClient(redisOptions);

redisClient.on('error', (error) => {
    console.error('Redis connection error:', error.message);
});

module.exports = redisClient;
