const { deleteProject } = require("../service");

async function deleteProjectController(request, reply) {
  const result = await deleteProject(request.params.id, request.orgId);
  return reply.status(200).send(result);
}

module.exports = deleteProjectController;
