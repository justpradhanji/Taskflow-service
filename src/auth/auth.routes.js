const authControllers = require("./controller");

async function authRoutes(fastify, options) {
  fastify.route({
    method: "POST",
    url: "/register",
    schema: {
      body: {
        type: "object",
        required: ["email", "password", "name"],
        properties: {
          email: { type: "string", format: "email" },
          password: { type: "string", minLength: 8 },
          name: { type: "string", minLength: 1 },
        },
      },
    },
    handler: authControllers.registerController,
  });

  fastify.route({
    method: "POST",
    url: "/login",
    schema: {
      body: {
        type: "object",
        required: ["email", "password"],
        properties: {
          email: { type: "string", format: "email" },
          password: { type: "string", minLength: 1 },
        },
      },
    },
    handler: authControllers.loginController,
  });

  fastify.route({
    method: "POST",
    url: "/refresh",
    schema: {
      body: {
        type: "object",
        required: ["refreshToken"],
        properties: {
          refreshToken: { type: "string", minLength: 1 },
        },
      },
    },
    handler: authControllers.refreshController,
  });

  fastify.route({
    method: "POST",
    url: "/logout",
    schema: {
      body: {
        type: "object",
        required: ["refreshToken"],
        properties: {
          refreshToken: { type: "string", minLength: 1 },
        },
      },
    },
    handler: authControllers.logoutController,
  });
}

module.exports = authRoutes;
