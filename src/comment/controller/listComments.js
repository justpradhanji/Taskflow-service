const { listComments } = require("../service");

async function listCommentsController(request, reply) {
  const { taskId } = request.params;
  const orgId = request.orgId;

  const result = await listComments({
    taskId,
    query: request.query,
    orgId,
  });

  return reply.status(200).send(result);
}

module.exports = listCommentsController;
