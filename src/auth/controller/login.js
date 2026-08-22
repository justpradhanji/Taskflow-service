const { loginUser } = require("../service");

async function loginController(request, reply) {
  const result = await loginUser(request.body);
  return reply.status(200).send(result);
}

module.exports = loginController;
