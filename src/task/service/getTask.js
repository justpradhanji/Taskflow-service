const { AppDataSource } = require("../../config/data-source");
const AppError = require("../../common/errors/app-error");

async function getTask(id, orgId) {
  const taskRepo = AppDataSource.getRepository("Task");

  const task = await taskRepo
    .createQueryBuilder("task")
    .innerJoinAndSelect("task.project", "project")
    .leftJoinAndSelect("task.assignments", "assignment")
    .leftJoinAndSelect("assignment.user", "user")
    .where("task.id = :id", { id })
    .andWhere("project.org_id = :orgId", { orgId })
    .andWhere("task.deleted_at IS NULL")
    .andWhere("project.deleted_at IS NULL")
    .getOne();

  if (!task) {
    throw new AppError("Task not found", "TASK_NOT_FOUND", 404);
  }

  return {
    id: task.id,
    project_id: task.project_id,
    title: task.title,
    description: task.description,
    status: task.status,
    priority: task.priority,
    due_date: task.due_date,
    created_at: task.created_at,
    updated_at: task.updated_at,
    assignments: (task.assignments || []).map((a) => ({
      id: a.id,
      user_id: a.user_id,
      assigned_at: a.assigned_at,
      user: a.user
        ? {
            id: a.user.id,
            name: a.user.name,
            email: a.user.email,
          }
        : null,
    })),
  };
}

module.exports = getTask;
