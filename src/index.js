require("reflect-metadata");
require("dotenv").config();
const Fastify = require("fastify");
const { AppDataSource } = require("./config/data-source");
const { envToLogger } = require("./config/logger.config");

const fastify = Fastify({
  logger: envToLogger[process.env.NODE_ENV] || true,
});

fastify.get("/", function (request, reply) {
  reply.send({ status: "ok", message: "TaskFlow Service API Running" });
});

const start = async () => {
  try {
    //  DB connection
    await AppDataSource.initialize();
    fastify.log.info("Database connected successfully");

    const port = process.env.PORT;
    const host = "0.0.0.0";

    await fastify.listen({ port, host });
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

const shutdown = async () => {
  try {
    await fastify.close();
    await AppDataSource.destroy();
    fastify.log.info("DB Shutdown complete.");
    process.exit(0);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

// Gracefull shutdown
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);

start();
