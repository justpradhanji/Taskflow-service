const Fastify = require("fastify");

const fastify = Fastify({
  logger: true,
});

fastify.get("/", function (request, reply) {
  reply.send({ hello: "world" });
});

const port = process.env.PORT;
const host = "0.0.0.0";

fastify.listen({ port: Number(port), host }, function (err, address) {
  if (err) {
    fastify.log.error(err);
    process.exit(1);
  }
});
