const { buildErrorResponses } = require("../../common/schema/error.schema");
const { bearerAuth } = require("../../common/schema/security.schema");

module.exports = {
  security: bearerAuth,
  tags: ["Tasks"],
  summary: "Assign a user to a task",
  params: {
    type: "object",
    required: ["id"],
    properties: {
      id: { type: "string", format: "uuid" },
    },
  },
  body: {
    type: "object",
    required: ["user_id"],
    properties: {
      user_id: { type: "string", format: "uuid" },
    },
  },
  response: {
    200: {
      type: "object",
      properties: {
        id: { type: "string" },
        task_id: { type: "string" },
        user_id: { type: "string" },
        assigned_at: { type: "string" },
      },
    },
    ...buildErrorResponses([400, 401, 403, 404]),
  },
};
