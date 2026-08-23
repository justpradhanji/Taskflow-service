const { buildErrorResponses } = require("../../common/schema/error.schema");
const { bearerAuth } = require("../../common/schema/security.schema");

module.exports = {
  security: bearerAuth,
  tags: ["Tasks"],
  summary: "Get task details by ID",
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
        id: { type: "string" },
        project_id: { type: "string" },
        title: { type: "string" },
        description: { type: "string", nullable: true },
        status: { type: "string" },
        priority: { type: "string" },
        due_date: { type: "string", nullable: true },
        created_at: { type: "string" },
        updated_at: { type: "string" },
        assignments: {
          type: "array",
          items: {
            type: "object",
            properties: {
              id: { type: "string" },
              user_id: { type: "string" },
              assigned_at: { type: "string" },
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
      },
    },
    ...buildErrorResponses([401, 403, 404]),
  },
};
