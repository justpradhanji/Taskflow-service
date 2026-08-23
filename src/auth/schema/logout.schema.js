const { buildErrorResponses } = require("../../common/schema/error.schema");

module.exports = {
  tags: ["Auth"],
  summary: "Log out user and revoke refresh token",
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
        message: { type: "string" },
      },
    },
    ...buildErrorResponses([400, 401, 429]),
  },
};
