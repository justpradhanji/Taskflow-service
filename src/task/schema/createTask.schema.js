const { buildErrorResponses } = require("../../common/schema/error.schema");
const { bearerAuth } = require("../../common/schema/security.schema");

module.exports = {
  security: bearerAuth,
  tags: ["Tasks"],
  summary: "Create a new task under a project",
  body: {
    type: "object",
    required: ["project_id", "title"],
    properties: {
      project_id: { type: "string", format: "uuid" },
      title: { type: "string", minLength: 1 },
      description: { type: "string", nullable: true },
      status: {
        type: "string",
        enum: ["todo", "in_progress", "review", "done"],
        default: "todo",
      },
      priority: {
        type: "string",
        enum: ["low", "medium", "high", "urgent"],
        default: "medium",
      },
      due_date: { type: "string", format: "date-time", nullable: true },
    },
  },
  response: {
    201: {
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
