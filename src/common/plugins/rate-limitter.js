const fastifyRateLimit = require("@fastify/rate-limit");
const { connection } = require("../../notification/notification.queue");

/**
 * Rate limiting plugin to prevent abuse
 * @param {import('fastify').FastifyInstance} fastify
 * @param {object} options
 */
async function rateLimitter(fastify, options) {
  await fastify.register(fastifyRateLimit, {
    max: 10,
    timeWindow: "1 minute",
    keyGenerator: (req) => req.ip,
    redis: connection,
    errorResponseBuilder: (req, context) => ({
      error: "Too many requests, please try again later",
      code: "RATE_LIMIT_EXCEEDED",
      details: { retryAfter: context.after },
    }),
  });
}

module.exports = rateLimitter;
