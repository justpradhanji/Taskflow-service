const { buildErrorResponses } = require("../../common/schema/error.schema");
const { bearerAuth } = require("../../common/schema/security.schema");

module.exports = {
  security: bearerAuth,
  tags: ["Organizations"],
  summary: "List all members in organization",
  response: {
    200: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: { type: "string" },
          org_id: { type: "string" },
          user_id: { type: "string" },
          role: { type: "string" },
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
    ...buildErrorResponses([401, 403]),
  },
};
