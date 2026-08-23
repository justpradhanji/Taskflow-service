const { Queue } = require("bullmq");
const Redis = require("ioredis");

// Application wide Redis connection
const connection = new Redis({
  host: process.env.REDIS_HOST || "localhost",
  port: process.env.REDIS_PORT,
  maxRetriesPerRequest: null,
});

// Notification queue
const notificationQueue = new Queue("notifications", {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 1000,
    },
  },
});

// Explicit Dead-Letter Queue for storing failed jobs
const deadLetterQueue = new Queue("notifications-dlq", {
  connection,
});

module.exports = {
  notificationQueue,
  deadLetterQueue,
  connection,
};
