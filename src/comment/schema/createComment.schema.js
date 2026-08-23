const { buildErrorResponses } = require("../../common/schema/error.schema");
const { bearerAuth } = require("../../common/schema/security.schema");

module.exports = {
  security: bearerAuth,
  tags: ["Comments"],
  summary: "Add a comment to a task",
  params: {
    type: "object",
    required: ["taskId"],
    properties: {
      taskId: { type: "string", format: "uuid" },
    },
  },
  body: {
    type: "object",
    required: ["content"],
    properties: {
      content: { type: "string", minLength: 1 },
    },
  },
  response: {
    201: {
      type: "object",
      properties: {
        id: { type: "string" },
        task_id: { type: "string" },
        user_id: { type: "string" },
        content: { type: "string" },
        created_at: { type: "string" },
        updated_at: { type: "string" },
      },
    },
    ...buildErrorResponses([400, 401, 403, 404]),
  },
};
