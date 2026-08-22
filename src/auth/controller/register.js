const { registerUser } = require("../service");

async function registerController(request, reply) {
  const result = await registerUser(request.body);
  return reply.status(201).send(result);
}

module.exports = registerController;
