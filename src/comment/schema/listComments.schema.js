const { buildErrorResponses } = require("../../common/schema/error.schema");
const { bearerAuth } = require("../../common/schema/security.schema");

module.exports = {
  security: bearerAuth,
  tags: ["Comments"],
  summary: "List comments for a task",
  params: {
    type: "object",
    required: ["taskId"],
    properties: {
      taskId: { type: "string", format: "uuid" },
    },
  },
  querystring: {
    type: "object",
    properties: {
      page: { type: "integer", minimum: 1, default: 1 },
      limit: { type: "integer", minimum: 1, maximum: 100, default: 20 },
    },
  },
  response: {
    200: {
      type: "object",
      properties: {
        data: {
          type: "array",
          items: {
            type: "object",
            properties: {
              id: { type: "string" },
              task_id: { type: "string" },
              user_id: { type: "string" },
              content: { type: "string" },
              created_at: { type: "string" },
              updated_at: { type: "string" },
              user: {
                type: "object",
                nullable: true,
                properties: {
                  id: { type: "string" },
                  name: { type: "string" },
                  email: { type: "string" },
                },
              },
            },
          },
        },
        total: { type: "integer" },
        page: { type: "integer" },
        limit: { type: "integer" },
      },
    },
    ...buildErrorResponses([401, 403, 404]),
  },
};
