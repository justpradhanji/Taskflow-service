const { listProjects } = require("../service");

async function listProjectsController(request, reply) {
  const result = await listProjects(request.query, request.orgId);
  return reply.status(200).send(result);
}

module.exports = listProjectsController;
