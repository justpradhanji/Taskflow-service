const { getProject } = require("../service");

async function getProjectController(request, reply) {
  const result = await getProject(request.params.id, request.orgId);
  return reply.status(200).send(result);
}

module.exports = getProjectController;
