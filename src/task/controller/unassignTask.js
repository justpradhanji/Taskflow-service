const { unassignTask } = require("../service");

async function unassignTaskController(request, reply) {
  const result = await unassignTask(
    request.params.id,
    request.params.userId,
    request.orgId,
  );
  return reply.status(200).send(result);
}

module.exports = unassignTaskController;
