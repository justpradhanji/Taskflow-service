const { getDashboard } = require("../service");

async function getDashboardController(request, reply) {
  const result = await getDashboard(request.params.id, request.orgId);
  return reply.status(200).send(result);
}

module.exports = getDashboardController;
