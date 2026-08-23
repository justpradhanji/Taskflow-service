const { buildErrorResponses } = require("../../common/schema/error.schema");
const { bearerAuth } = require("../../common/schema/security.schema");

module.exports = {
  security: bearerAuth,
  tags: ["Notifications"],
  summary: "Get notification background job status by ID",
  params: {
    type: "object",
    required: ["id"],
    properties: {
      id: { type: "string" },
    },
  },
  response: {
    200: {
      type: "object",
      properties: {
        jobId: { type: "string" },
        status: { type: "string", enum: ["pending", "active", "completed", "failed"] },
        data: { type: "object", nullable: true },
        result: { type: "object", nullable: true },
        failedReason: { type: "string", nullable: true },
        attemptsMade: { type: "integer" },
      },
    },
    ...buildErrorResponses([401, 404]),
  },
};
