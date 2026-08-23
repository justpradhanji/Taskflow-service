const { buildErrorResponses } = require("../../common/schema/error.schema");

module.exports = {
  tags: ["Auth"],
  summary: "Refresh JWT access token using refresh token",
  body: {
    type: "object",
    required: ["refreshToken"],
    properties: {
      refreshToken: { type: "string", minLength: 1 },
    },
  },
  response: {
    200: {
      type: "object",
      properties: {
        accessToken: { type: "string" },
        refreshToken: { type: "string" },
      },
    },
    ...buildErrorResponses([400, 401, 429]),
  },
};
