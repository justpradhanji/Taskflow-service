const { buildErrorResponses } = require("../../common/schema/error.schema");
const { bearerAuth } = require("../../common/schema/security.schema");

module.exports = {
  security: bearerAuth,
  tags: ["Projects"],
  summary: "Update a project by ID",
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
      name: { type: "string", minLength: 1 },
      description: { type: "string", nullable: true },
    },
  },
  response: {
    200: {
      type: "object",
      properties: {
        id: { type: "string" },
        org_id: { type: "string" },
        name: { type: "string" },
        description: { type: "string", nullable: true },
        created_at: { type: "string" },
        updated_at: { type: "string" },
      },
    },
    ...buildErrorResponses([400, 401, 403, 404]),
  },
};
