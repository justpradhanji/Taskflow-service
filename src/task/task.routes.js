const taskControllers = require("./controller");
const { requireOrgContext } = require("../common/hooks/validateUser");

async function taskRoutes(fastify, options) {
  fastify.addHook("preHandler", requireOrgContext);

  fastify.route({
    method: "POST",
    url: "/",
    schema: {
      tags: ["Tasks"],
      summary: "Create a new task under a project",
      body: {
        type: "object",
        required: ["project_id", "title"],
        properties: {
          project_id: { type: "string", format: "uuid" },
          title: { type: "string", minLength: 1 },
          description: { type: "string", nullable: true },
          status: {
            type: "string",
            enum: ["todo", "in_progress", "review", "done"],
            default: "todo",
          },
          priority: {
            type: "string",
            enum: ["low", "medium", "high", "urgent"],
            default: "medium",
          },
          due_date: { type: "string", format: "date-time", nullable: true },
        },
      },
    },
    handler: taskControllers.createTaskController,
  });

  fastify.route({
    method: "GET",
    url: "/",
    schema: {
      tags: ["Tasks"],
      summary:
        "List tasks within caller's organization with filters and pagination",
      querystring: {
        type: "object",
        properties: {
          status: {
            type: "string",
            enum: ["todo", "in_progress", "review", "done"],
          },
          priority: {
            type: "string",
            enum: ["low", "medium", "high", "urgent"],
          },
          assignee: { type: "string", format: "uuid" },
          due_date_from: { type: "string", format: "date-time" },
          due_date_to: { type: "string", format: "date-time" },
          page: { type: "integer", minimum: 1, default: 1 },
          limit: { type: "integer", minimum: 1, maximum: 100, default: 20 },
        },
      },
    },
    handler: taskControllers.listTasksController,
  });

  fastify.route({
    method: "GET",
    url: "/:id",
    schema: {
      tags: ["Tasks"],
      summary: "Get task details by ID",

      params: {
        type: "object",
        required: ["id"],
        properties: {
          id: { type: "string", format: "uuid" },
        },
      },
    },
    handler: taskControllers.getTaskController,
  });

  fastify.route({
    method: "PATCH",
    url: "/:id",
    schema: {
      tags: ["Tasks"],
      summary: "Update task by ID",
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
          title: { type: "string", minLength: 1 },
          description: { type: "string", nullable: true },
          status: {
            type: "string",
            enum: ["todo", "in_progress", "review", "done"],
          },
          priority: {
            type: "string",
            enum: ["low", "medium", "high", "urgent"],
          },
          due_date: { type: "string", format: "date-time", nullable: true },
        },
      },
    },
    handler: taskControllers.updateTaskController,
  });

  fastify.route({
    method: "DELETE",
    url: "/:id",
    schema: {
      tags: ["Tasks"],
      summary: "Soft-delete task",

      params: {
        type: "object",
        required: ["id"],
        properties: {
          id: { type: "string", format: "uuid" },
        },
      },
    },
    handler: taskControllers.deleteTaskController,
  });

  fastify.route({
    method: "POST",
    url: "/:id/assign",
    schema: {
      tags: ["Tasks"],
      summary: "Assign a user to a task",

      params: {
        type: "object",
        required: ["id"],
        properties: {
          id: { type: "string", format: "uuid" },
        },
      },
      body: {
        type: "object",
        required: ["user_id"],
        properties: {
          user_id: { type: "string", format: "uuid" },
        },
      },
    },
    handler: taskControllers.assignTaskController,
  });

  fastify.route({
    method: "DELETE",
    url: "/:id/assign/:userId",
    schema: {
      tags: ["Tasks"],
      summary: "Unassign a user from a task",
      params: {
        type: "object",
        required: ["id", "userId"],
        properties: {
          id: { type: "string", format: "uuid" },
          userId: { type: "string", format: "uuid" },
        },
      },
    },
    handler: taskControllers.unassignTaskController,
  });
}

module.exports = taskRoutes;
