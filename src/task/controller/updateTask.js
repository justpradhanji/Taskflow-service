const { updateTask } = require("../service");

async function updateTaskController(request, reply) {
  const result = await updateTask(
    request.params.id,
    request.body,
    request.orgId,
  );
  return reply.status(200).send(result);
}

module.exports = updateTaskController;
