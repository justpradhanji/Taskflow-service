const { createTask } = require("../service");

async function createTaskController(request, reply) {
  const { title } = request.body;
  if (!title || !title.trim()) {
    throw new AppError("Task title is required", "INVALID_INPUT", 400);
  }

  const result = await createTask(request.body, request.orgId);
  return reply.status(201).send(result);
}

module.exports = createTaskController;
