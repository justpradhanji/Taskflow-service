const authControllers = require("./controller");
const registerSchema = require("./schema/register.schema");
const loginSchema = require("./schema/login.schema");
const refreshSchema = require("./schema/refresh.schema");
const logoutSchema = require("./schema/logout.schema");
const rateLimitter = require("../common/plugins/rate-limitter");

async function authRoutes(fastify, options) {
  await fastify.register(rateLimitter);

  fastify.route({
    method: "POST",
    url: "/register",
    schema: registerSchema,
    handler: authControllers.registerController,
  });

  fastify.route({
    method: "POST",
    url: "/login",
    schema: loginSchema,
    handler: authControllers.loginController,
  });

  fastify.route({
    method: "POST",
    url: "/refresh",
    schema: refreshSchema,
    handler: authControllers.refreshController,
  });

  fastify.route({
    method: "POST",
    url: "/logout",
    schema: logoutSchema,
    handler: authControllers.logoutController,
  });
}

module.exports = authRoutes;
