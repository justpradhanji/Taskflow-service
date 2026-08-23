const { buildErrorResponses } = require("../../common/schema/error.schema");
const { bearerAuth } = require("../../common/schema/security.schema");

module.exports = {
  security: bearerAuth,
  tags: ["Projects", "Tasks"],
  summary: "Get task metrics dashboard for a project",
  params: {
    type: "object",
    required: ["id"],
    properties: {
      id: { type: "string", format: "uuid" },
    },
  },
  response: {
    200: {
      type: "object",
      properties: {
        total_tasks: { type: "integer" },
        by_status: {
          type: "object",
          properties: {
            todo: { type: "integer" },
            in_progress: { type: "integer" },
            review: { type: "integer" },
            done: { type: "integer" },
          },
        },
      },
    },
    ...buildErrorResponses([401, 403, 404]),
  },
};
