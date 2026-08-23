const { AppDataSource } = require("../../config/data-source");
const AppError = require("../../common/errors/app-error");

async function updateTask(
  id,
  { title, description, status, priority, due_date },
  orgId,
) {
  const taskRepo = AppDataSource.getRepository("Task");

  const task = await taskRepo
    .createQueryBuilder("task")
    .innerJoinAndSelect("task.project", "project")
    .where("task.id = :id", { id })
    .andWhere("project.org_id = :orgId", { orgId })
    .andWhere("task.deleted_at IS NULL")
    .andWhere("project.deleted_at IS NULL")
    .getOne();

  if (!task) {
    throw new AppError("Task not found", "TASK_NOT_FOUND", 404);
  }

  if (title !== undefined) {
    if (!title.trim()) {
      throw new AppError("Task title cannot be empty", "INVALID_INPUT", 400);
    }
    task.title = title.trim();
  }

  if (description) task.description = description ? description.trim() : null;

  if (status) task.status = status;

  if (priority) task.priority = priority;

  if (due_date) task.due_date = due_date ? new Date(due_date) : null;

  const savedTask = await taskRepo.save(task);
  delete savedTask.project; // don't attach raw project object unless needed
  return savedTask;
}

module.exports = updateTask;
