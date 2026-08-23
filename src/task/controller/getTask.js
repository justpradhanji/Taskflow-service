const { getTask } = require("../service");

async function getTaskController(request, reply) {
  const result = await getTask(request.params.id, request.orgId);
  return reply.status(200).send(result);
}

module.exports = getTaskController;
