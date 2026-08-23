const { listTasks } = require("../service");

async function listTasksController(request, reply) {
  const result = await listTasks(request.query, request.orgId);
  return reply.status(200).send(result);
}

module.exports = listTasksController;
