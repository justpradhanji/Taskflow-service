const { addMember } = require("../service");

async function addMemberController(request, reply) {
  const result = await addMember(request.body, request.orgId);
  return reply.status(201).send(result);
}

module.exports = addMemberController;
