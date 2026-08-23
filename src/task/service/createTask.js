const { IsNull } = require("typeorm");
const { AppDataSource } = require("../../config/data-source");
const AppError = require("../../common/errors/app-error");

async function createTask(
  { project_id, title, description, status, priority, due_date },
  orgId,
) {
  const projectRepo = AppDataSource.getRepository("Project");
  const taskRepo = AppDataSource.getRepository("Task");

  const project = await projectRepo.findOne({
    where: {
      id: project_id,
      org_id: orgId,
      deleted_at: IsNull(),
    },
  });

  if (!project) {
    throw new AppError("Project not found", "PROJECT_NOT_FOUND", 404);
  }

  const task = taskRepo.create({
    project_id,
    title: title.trim(),
    description: description ? description.trim() : null,
    status: status,
    priority: priority,
    due_date: due_date ? new Date(due_date) : null,
  });

  const savedTask = await taskRepo.save(task);
  return savedTask;
}

module.exports = createTask;
