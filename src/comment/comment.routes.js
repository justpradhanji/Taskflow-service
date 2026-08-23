const commentControllers = require("./controller");
const { requireOrgContext } = require("../common/hooks/validateUser");
const createCommentSchema = require("./schema/createComment.schema");
const listCommentsSchema = require("./schema/listComments.schema");

async function commentRoutes(fastify, options) {
  fastify.addHook("preHandler", requireOrgContext);

  fastify.route({
    method: "POST",
    url: "/:taskId/comments",
    schema: createCommentSchema,
    handler: commentControllers.createCommentController,
  });

  fastify.route({
    method: "GET",
    url: "/:taskId/comments",
    schema: listCommentsSchema,
    handler: commentControllers.listCommentsController,
  });
}

module.exports = commentRoutes;
