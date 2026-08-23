const { buildErrorResponses } = require("../../common/schema/error.schema");
const { bearerAuth } = require("../../common/schema/security.schema");

module.exports = {
  security: bearerAuth,
  tags: ["Tasks"],
  summary: "Update task by ID",
  params: {
    type: "object",
    required: ["id"],
    properties: {
      id: { type: "string", format: "uuid" },
    },
  },
  body: {
    type: "object",
    properties: {
      title: { type: "string", minLength: 1 },
      description: { type: "string", nullable: true },
      status: {
        type: "string",
        enum: ["todo", "in_progress", "review", "done"],
      },
      priority: {
        type: "string",
        enum: ["low", "medium", "high", "urgent"],
      },
      due_date: { type: "string", format: "date-time", nullable: true },
    },
  },
  response: {
    200: {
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
    ...buildErrorResponses([400, 401, 403, 404]),
  },
};
