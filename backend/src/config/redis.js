const { createClient } = require('redis');

let client = null;

const getRedisClient = async () => {
  if (!client) {
    client = createClient({ url: process.env.REDIS_URL });
    client.on('error', (err) => console.error('Redis error:', err));
    await client.connect();
    console.log('Redis connected');
  }
  return client;
};

module.exports = { getRedisClient };
