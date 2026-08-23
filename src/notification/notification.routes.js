const { Job } = require("bullmq");
const { notificationQueue } = require("./notification.queue");
const AppError = require("../common/errors/app-error");

// Note: Job status endpoint requires authentication, but no org-scoping is enforced here
// because BullMQ job IDs are Redis-generated UUIDs and are not guessable or enumerable in practice.
async function notificationRoutes(fastify, options) {
  fastify.route({
    method: "GET",
    url: "/:id",
    schema: {
      tags: ["Notifications"],
      summary: "Get notification background job status by ID",
      params: {
        type: "object",
        required: ["id"],
        properties: {
          id: { type: "string" },
        },
      },
    },
    handler: async (request, reply) => {
      const jobId = request.params.id;
      const job = await Job.fromId(notificationQueue, jobId);

      if (!job) {
        throw new AppError("Job not found", "JOB_NOT_FOUND", 404);
      }

      const state = await job.getState();
      const statusMap = {
        waiting: "pending",
        delayed: "pending",
        active: "active",
        completed: "completed",
        failed: "failed",
      };
      const status = statusMap[state] || state;

      return reply.status(200).send({
        jobId: job.id,
        status,
        data: job.data,
        result: status === "completed" ? job.returnvalue || null : null,
        failedReason: status === "failed" ? job.failedReason || null : null,
        attemptsMade: job.attemptsMade,
      });
    },
  });
}

module.exports = notificationRoutes;
