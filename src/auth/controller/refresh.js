const { refreshAccessToken } = require("../service");

async function refreshController(request, reply) {
  const result = await refreshAccessToken(request.body);
  return reply.status(200).send(result);
}

module.exports = refreshController;
