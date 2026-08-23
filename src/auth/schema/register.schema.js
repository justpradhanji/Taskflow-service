const { buildErrorResponses } = require("../../common/schema/error.schema");

module.exports = {
  tags: ["Auth"],
  summary: "Register a new user account",
  body: {
    type: "object",
    required: ["email", "password", "name"],
    properties: {
      email: { type: "string", format: "email" },
      password: { type: "string", minLength: 8 },
      name: { type: "string", minLength: 1 },
    },
  },
  response: {
    201: {
      type: "object",
      properties: {
        id: { type: "string" },
        name: { type: "string" },
        email: { type: "string" },
        created_at: { type: "string" },
      },
    },
    ...buildErrorResponses([400, 409, 429]),
  },
};
