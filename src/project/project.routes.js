const projectControllers = require("./controller");
const taskControllers = require("../task/controller");
const {
  requireOrgContext,
  requireOrgAdmin,
} = require("../common/hooks/validateUser");

async function projectRoutes(fastify, options) {
  fastify.addHook("preHandler", requireOrgContext);

  fastify.route({
    method: "POST",
    url: "/",
    preHandler: requireOrgAdmin,
    schema: {
      tags: ["Projects"],
      summary: "Create a new project",
      body: {
        type: "object",
        required: ["name"],
        properties: {
          name: { type: "string", minLength: 1 },
          description: { type: "string", nullable: true },
        },
      },
    },
    handler: projectControllers.createProjectController,
  });

  fastify.route({
    method: "GET",
    url: "/",
    schema: {
      tags: ["Projects"],
      summary: "List all projects in caller's organization",
      querystring: {
        type: "object",
        properties: {
          page: { type: "integer", minimum: 1, default: 1 },
          limit: { type: "integer", minimum: 1, maximum: 100, default: 20 },
        },
      },
    },
    handler: projectControllers.listProjectsController,
  });

  fastify.route({
    method: "GET",
    url: "/:id",
    schema: {
      tags: ["Projects"],
      summary: "Get a project detail",

      params: {
        type: "object",
        required: ["id"],
        properties: {
          id: { type: "string", format: "uuid" },
        },
      },
    },
    handler: projectControllers.getProjectController,
  });

  fastify.route({
    method: "PATCH",
    url: "/:id",
    schema: {
      tags: ["Projects"],
      summary: "Update a project by ID",

      params: {
        type: "object",
        required: ["id"],
        properties: {
          id: { type: "string", format: "uuid" },
        },
      },
      body: {
        type: "object",
        properties: {
          name: { type: "string", minLength: 1 },
          description: { type: "string", nullable: true },
        },
      },
    },
    handler: projectControllers.updateProjectController,
  });

  fastify.route({
    method: "DELETE",
    url: "/:id",
    preHandler: requireOrgAdmin,
    schema: {
      tags: ["Projects"],
      summary: "Soft-delete a project",

      params: {
        type: "object",
        required: ["id"],
        properties: {
          id: { type: "string", format: "uuid" },
        },
      },
    },
    handler: projectControllers.deleteProjectController,
  });

  fastify.route({
    method: "GET",
    url: "/:id/dashboard",
    schema: {
      tags: ["Projects", "Tasks"],
      summary: "Get task metrics dashboard for a project",

      params: {
        type: "object",
        required: ["id"],
        properties: {
          id: { type: "string", format: "uuid" },
        },
      },
    },
    handler: taskControllers.getDashboardController,
  });
}

module.exports = projectRoutes;
