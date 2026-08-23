const { buildErrorResponses } = require("../../common/schema/error.schema");
const { bearerAuth } = require("../../common/schema/security.schema");

module.exports = {
  security: bearerAuth,
  tags: ["Organizations"],
  summary: "Add a member to organization",
  body: {
    type: "object",
    required: ["email"],
    properties: {
      email: { type: "string", format: "email" },
      role: { type: "string", enum: ["org_admin", "member"] },
    },
  },
  response: {
    201: {
      type: "object",
      properties: {
        id: { type: "string" },
        org_id: { type: "string" },
        user_id: { type: "string" },
        role: { type: "string" },
        created_at: { type: "string" },
        user: {
          type: "object",
          properties: {
            id: { type: "string" },
            name: { type: "string" },
            email: { type: "string" },
          },
        },
      },
    },
    ...buildErrorResponses([400, 401, 403, 404, 409]),
  },
};
