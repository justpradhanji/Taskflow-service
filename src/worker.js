require("reflect-metadata");
require("dotenv").config();
const { Worker } = require("bullmq");
const Redis = require("ioredis");
const { AppDataSource } = require("./config/data-source");
const {
  processNotificationJob,
} = require("./notification/notification.processor");
const { deadLetterQueue } = require("./notification/notification.queue");

console.log("Starting TaskFlow Background Worker Process...");

// BullMQ Queue
const redisConnection = new Redis({
  host: process.env.REDIS_HOST || "localhost",
  port: process.env.REDIS_PORT,
  maxRetriesPerRequest: null,
});

async function startWorker() {
  try {
    await AppDataSource.initialize();
    console.log("Worker database connection pool initialized successfully.");

    const worker = new Worker("notifications", processNotificationJob, {
      connection: redisConnection,
      concurrency: 5,
    });

    worker.on("completed", (job, returnvalue) => {
      console.log(
        `[WORKER] Job ${job.id} completed successfully:`,
        returnvalue,
      );
    });

    worker.on("failed", async (job, err) => {
      console.error(
        `[WORKER] Job ${job ? job.id : "unknown"} failed with error:`,
        err.message,
      );

      // If retry attempts are exhausted (attemptsMade >= attempts), forward to Dead-Letter Queue (DLQ)
      const maxAttempts = job?.opts?.attempts || 3;
      if (job && job.attemptsMade >= maxAttempts) {
        try {
          await deadLetterQueue.add(
            "dead-letter-job",
            {
              originalJobId: job.id,
              queueName: job.queueName,
              name: job.name,
              data: job.data,
              failedReason: err.message,
              failedAt: new Date().toISOString(),
              attemptsMade: job.attemptsMade,
            },
            { jobId: `dlq-${job.id}` },
          );
          console.log(
            `[WORKER] Job ${job.id} exhausted ${job.attemptsMade} retries. Moved to Dead-Letter Queue (notifications-dlq).`,
          );
        } catch (dlqErr) {
          console.error(
            `[WORKER] Failed to move job ${job.id} to Dead-Letter Queue:`,
            dlqErr,
          );
        }
      }
    });

    const shutdown = async (signal) => {
      console.log(
        `[WORKER] Received ${signal}. Shutting down worker process...`,
      );
      try {
        await worker.close();
        await redisConnection.quit();
        await AppDataSource.destroy();
        console.log("[WORKER] Clean shutdown complete.");
        process.exit(0);
      } catch (err) {
        console.error("[WORKER] Error during shutdown:", err);
        process.exit(1);
      }
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
  } catch (err) {
    console.error("Worker failed to start:", err);
    process.exit(1);
  }
}

startWorker();
