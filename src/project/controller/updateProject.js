const { updateProject } = require("../service");

async function updateProjectController(request, reply) {
  const result = await updateProject(
    request.params.id,
    request.body,
    request.orgId,
  );
  return reply.status(200).send(result);
}

module.exports = updateProjectController;
