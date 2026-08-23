const { buildErrorResponses } = require("../../common/schema/error.schema");
const { bearerAuth } = require("../../common/schema/security.schema");

module.exports = {
  security: bearerAuth,
  tags: ["Tasks"],
  summary: "List tasks within caller's organization with filters and pagination",
  querystring: {
    type: "object",
    properties: {
      status: {
        type: "string",
        enum: ["todo", "in_progress", "review", "done"],
      },
      priority: {
        type: "string",
        enum: ["low", "medium", "high", "urgent"],
      },
      assignee: { type: "string", format: "uuid" },
      due_date_from: { type: "string", format: "date-time" },
      due_date_to: { type: "string", format: "date-time" },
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
              project_id: { type: "string" },
              title: { type: "string" },
              description: { type: "string", nullable: true },
              status: { type: "string" },
              priority: { type: "string" },
              due_date: { type: "string", nullable: true },
              created_at: { type: "string" },
              updated_at: { type: "string" },
            },
          },
        },
        total: { type: "integer" },
        page: { type: "integer" },
        limit: { type: "integer" },
      },
    },
    ...buildErrorResponses([401, 403]),
  },
};
