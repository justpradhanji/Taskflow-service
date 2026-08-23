const { createOrganization } = require("../service");

async function createOrganizationController(request, reply) {
  const result = await createOrganization(request.body, request.authUser.id);
  return reply.status(201).send(result);
}

module.exports = createOrganizationController;
