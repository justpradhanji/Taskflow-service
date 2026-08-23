const { deleteTask } = require("../service");

async function deleteTaskController(request, reply) {
  const result = await deleteTask(request.params.id, request.orgId);
  return reply.status(200).send(result);
}

module.exports = deleteTaskController;
