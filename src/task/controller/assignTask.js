const { assignTask } = require("../service");

async function assignTaskController(request, reply) {
  const result = await assignTask(
    request.params.id,
    request.body,
    request.orgId,
  );

  return reply.status(201).send(result);
}

module.exports = assignTaskController;
