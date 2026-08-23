const { createProject } = require("../service");
const AppError = require("../../common/errors/app-error");

async function createProjectController(request, reply) {
  const { name, description } = request.body;

  if (!name.trim())
    throw new AppError("Project name is required", "INVALID_INPUT", 400);

  const result = await createProject({ name, description }, request.orgId);
  return reply.status(201).send(result);
}

module.exports = createProjectController;
