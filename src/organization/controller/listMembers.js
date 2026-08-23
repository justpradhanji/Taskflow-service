const { listMembers } = require("../service");

async function listMembersController(request, reply) {
  const result = await listMembers(request.orgId);
  return reply.status(200).send(result);
}

module.exports = listMembersController;
