const taskControllers = require("./controller");
const { requireOrgContext } = require("../common/hooks/validateUser");
const createTaskSchema = require("./schema/createTask.schema");
const listTasksSchema = require("./schema/listTasks.schema");
const getTaskSchema = require("./schema/getTask.schema");
const updateTaskSchema = require("./schema/updateTask.schema");
const deleteTaskSchema = require("./schema/deleteTask.schema");
const assignTaskSchema = require("./schema/assignTask.schema");
const unassignTaskSchema = require("./schema/unassignTask.schema");

async function taskRoutes(fastify, options) {
  fastify.addHook("preHandler", requireOrgContext);

  fastify.route({
    method: "POST",
    url: "/",
    schema: createTaskSchema,
    handler: taskControllers.createTaskController,
  });

  fastify.route({
    method: "GET",
    url: "/",
    schema: listTasksSchema,
    handler: taskControllers.listTasksController,
  });

  fastify.route({
    method: "GET",
    url: "/:id",
    schema: getTaskSchema,
    handler: taskControllers.getTaskController,
  });

  fastify.route({
    method: "PATCH",
    url: "/:id",
    schema: updateTaskSchema,
    handler: taskControllers.updateTaskController,
  });

  fastify.route({
    method: "DELETE",
    url: "/:id",
    schema: deleteTaskSchema,
    handler: taskControllers.deleteTaskController,
  });

  fastify.route({
    method: "POST",
    url: "/:id/assign",
    schema: assignTaskSchema,
    handler: taskControllers.assignTaskController,
  });

  fastify.route({
    method: "DELETE",
    url: "/:id/assign/:userId",
    schema: unassignTaskSchema,
    handler: taskControllers.unassignTaskController,
  });
}

module.exports = taskRoutes;
