const { buildErrorResponses } = require("../../common/schema/error.schema");
const { bearerAuth } = require("../../common/schema/security.schema");

module.exports = {
  security: bearerAuth,
  tags: ["Projects"],
  summary: "Soft-delete a project",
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
        message: { type: "string" },
        id: { type: "string" },
      },
    },
    ...buildErrorResponses([401, 403, 404]),
  },
};
