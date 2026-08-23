const { AppDataSource } = require("../../config/data-source");
const AppError = require("../../common/errors/app-error");

async function unassignTask(taskId, userId, orgId) {
  const taskRepo = AppDataSource.getRepository("Task");
  const assignmentRepo = AppDataSource.getRepository("TaskAssignment");

  // 1. Verify task belongs to caller's org
  const task = await taskRepo
    .createQueryBuilder("task")
    .innerJoin("task.project", "project")
    .where("task.id = :taskId", { taskId })
    .andWhere("project.org_id = :orgId", { orgId })
    .andWhere("task.deleted_at IS NULL")
    .andWhere("project.deleted_at IS NULL")
    .getOne();

  if (!task) throw new AppError("Task not found", "TASK_NOT_FOUND", 404);

  // 2. Delete task assignment
  const assignment = await assignmentRepo.findOneBy({
    task_id: taskId,
    user_id: userId,
  });

  if (!assignment)
    throw new AppError("Assignment not found", "ASSIGNMENT_NOT_FOUND", 404);

  await assignmentRepo.remove(assignment);

  return { message: "User unassigned from task successfully" };
}

module.exports = unassignTask;
