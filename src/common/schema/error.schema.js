// common/schema/error.schema.js
const errorSchema = {
  type: "object",
  properties: {
    error: { type: "string" },
    code: { type: "string" },
    details: { type: "object" },
  },
};

const buildErrorResponses = (codes) =>
  codes.reduce((acc, code) => ({ ...acc, [code]: errorSchema }), {});

module.exports = { errorSchema, buildErrorResponses };
