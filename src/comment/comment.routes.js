const commentControllers = require("./controller");
const { requireOrgContext } = require("../common/hooks/validateUser");

async function commentRoutes(fastify, options) {
  fastify.addHook("preHandler", requireOrgContext);

  fastify.route({
    method: "POST",
    url: "/:taskId/comments",
    schema: {
      tags: ["Comments"],
      summary: "Add a comment to a task",
      params: {
        type: "object",
        required: ["taskId"],
        properties: {
          taskId: { type: "string", format: "uuid" },
        },
      },
      body: {
        type: "object",
        required: ["content"],
        properties: {
          content: { type: "string", minLength: 1 },
        },
      },
    },
    handler: commentControllers.createCommentController,
  });

  fastify.route({
    method: "GET",
    url: "/:taskId/comments",
    schema: {
      tags: ["Comments"],
      summary: "List comments for a task",
      params: {
        type: "object",
        required: ["taskId"],
        properties: {
          taskId: { type: "string", format: "uuid" },
        },
      },
      querystring: {
        type: "object",
        properties: {
          page: { type: "integer", minimum: 1, default: 1 },
          limit: { type: "integer", minimum: 1, maximum: 100, default: 20 },
        },
      },
    },
    handler: commentControllers.listCommentsController,
  });
}

module.exports = commentRoutes;
