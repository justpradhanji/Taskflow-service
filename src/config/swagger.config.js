const SWAGGER_CONFIGS = {
  mode: "dynamic",
  openapi: {
    openapi: "3.0.0",
    info: {
      title: "Taskflow Service",
      description: "API Docs for the Taskflow - project management system",
      version: "1.0.0",
    },
    externalDocs: {
      url: "https://swagger.io",
      description: "Find more info here",
    },
    servers: [
      {
        url: "/",
        description: "Current Server Host",
      },
    ],
    tags: [{ name: "Taskflow Service" }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
};

const SWAGGER_UI_CONFIGS = {
  routePrefix: "/docs",
  exposeRoute: true,
  uiConfig: {
    docExpansion: "list",
    deepLinking: false,
  },
  deepLinking: false,
};

module.exports = {
  SWAGGER_CONFIGS,
  SWAGGER_UI_CONFIGS,
};
