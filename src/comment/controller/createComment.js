const { createComment } = require("../service");

async function createCommentController(request, reply) {
  const { taskId } = request.params;
  const { content } = request.body;
  const userId = request.authUser.id;
  const orgId = request.orgId;

  const result = await createComment({
    taskId,
    content,
    userId,
    orgId,
  });

  return reply.status(201).send(result);
}

module.exports = createCommentController;
