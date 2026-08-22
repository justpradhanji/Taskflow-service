const { logoutUser } = require("../service");

async function logoutController(request, reply) {
  const result = await logoutUser(request.body);
  return reply.status(200).send(result);
}

module.exports = logoutController;
