const projectControllers = require("./controller");
const taskControllers = require("../task/controller");
const {
  requireOrgContext,
  requireOrgAdmin,
} = require("../common/hooks/validateUser");
const createProjectSchema = require("./schema/createProject.schema");
const listProjectsSchema = require("./schema/listProjects.schema");
const getProjectSchema = require("./schema/getProject.schema");
const updateProjectSchema = require("./schema/updateProject.schema");
const deleteProjectSchema = require("./schema/deleteProject.schema");
const getDashboardSchema = require("./schema/getDashboard.schema");

async function projectRoutes(fastify, options) {
  fastify.addHook("preHandler", requireOrgContext);

  fastify.route({
    method: "POST",
    url: "/",
    preHandler: requireOrgAdmin,
    schema: createProjectSchema,
    handler: projectControllers.createProjectController,
  });

  fastify.route({
    method: "GET",
    url: "/",
    schema: listProjectsSchema,
    handler: projectControllers.listProjectsController,
  });

  fastify.route({
    method: "GET",
    url: "/:id",
    schema: getProjectSchema,
    handler: projectControllers.getProjectController,
  });

  fastify.route({
    method: "PATCH",
    url: "/:id",
    schema: updateProjectSchema,
    handler: projectControllers.updateProjectController,
  });

  fastify.route({
    method: "DELETE",
    url: "/:id",
    preHandler: requireOrgAdmin,
    schema: deleteProjectSchema,
    handler: projectControllers.deleteProjectController,
  });

  fastify.route({
    method: "GET",
    url: "/:id/dashboard",
    schema: getDashboardSchema,
    handler: taskControllers.getDashboardController,
  });
}

module.exports = projectRoutes;
