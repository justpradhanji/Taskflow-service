require("reflect-metadata");
require("dotenv").config();
const Fastify = require("fastify");
const fastifyCors = require("@fastify/cors");
const fastifySwagger = require("@fastify/swagger");
const fastifySwaggerUi = require("@fastify/swagger-ui");
const { AppDataSource } = require("./config/data-source");
const { envToLogger } = require("./config/logger.config");
const errorHandler = require("./common/plugins/error-handler");
const authRoutes = require("./auth/auth.routes");
const organizationRoutes = require("./organization/organization.routes");
const projectRoutes = require("./project/project.routes");
const taskRoutes = require("./task/task.routes");
const commentRoutes = require("./comment/comment.routes");
const notificationRoutes = require("./notification/notification.routes");
const {
  SWAGGER_CONFIGS,
  SWAGGER_UI_CONFIGS,
} = require("./config/swagger.config");
const { validateUser } = require("./common/hooks/validateUser");

const fastify = Fastify({
  logger: envToLogger[process.env.NODE_ENV] || true,
});

// Plugins
fastify.register(fastifyCors, { origin: true });
fastify.setErrorHandler(errorHandler);
fastify.register(fastifySwagger, SWAGGER_CONFIGS);
fastify.register(fastifySwaggerUi, SWAGGER_UI_CONFIGS);

//hooks
fastify.addHook("onRequest", validateUser);

// Routes
fastify.register(authRoutes, { prefix: "/auth" });
fastify.register(organizationRoutes, { prefix: "/organizations" });
fastify.register(projectRoutes, { prefix: "/projects" });
fastify.register(taskRoutes, { prefix: "/tasks" });
fastify.register(commentRoutes, { prefix: "/tasks" });
fastify.register(notificationRoutes, { prefix: "/jobs" });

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

// Graceful shutdown
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);

start();
