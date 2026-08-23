const { AppDataSource } = require("../../config/data-source");
const AppError = require("../../common/errors/app-error");

async function deleteTask(id, orgId) {
  const taskRepo = AppDataSource.getRepository("Task");

  const task = await taskRepo
    .createQueryBuilder("task")
    .innerJoin("task.project", "project")
    .where("task.id = :id", { id })
    .andWhere("project.org_id = :orgId", { orgId })
    .andWhere("task.deleted_at IS NULL")
    .andWhere("project.deleted_at IS NULL")
    .getOne();

  if (!task) {
    throw new AppError("Task not found", "TASK_NOT_FOUND", 404);
  }

  task.deleted_at = new Date();
  await taskRepo.save(task);

  return { message: "Task deleted successfully", id };
}

module.exports = deleteTask;
