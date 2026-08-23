const { AppDataSource } = require("../../config/data-source");
const AppError = require("../../common/errors/app-error");
const { notificationQueue } = require("../../notification/notification.queue");

async function assignTask(taskId, { user_id }, orgId) {
  const taskRepo = AppDataSource.getRepository("Task");
  const orgMemberRepo = AppDataSource.getRepository("OrgMember");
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

  if (!task) {
    throw new AppError("Task not found", "TASK_NOT_FOUND", 404);
  }

  // 2. Verify target user belongs to caller's org
  const member = await orgMemberRepo.findOneBy({
    org_id: orgId,
    user_id: user_id,
  });

  if (!member) {
    throw new AppError(
      "Target user does not belong to this organization",
      "USER_NOT_IN_ORGANIZATION",
      400,
    );
  }

  // 3. Check existing assignment or create new
  let assignment = await assignmentRepo.findOneBy({
    task_id: taskId,
    user_id: user_id,
  });

  if (!assignment) {
    assignment = assignmentRepo.create({
      task_id: taskId,
      user_id: user_id,
    });
    assignment = await assignmentRepo.save(assignment);
  }

  // Add to notification Queue
  try {
    await notificationQueue.add("task-assigned", { taskId, userId: user_id });
  } catch (err) {
    console.error("Failed to enqueue notification job", err);
  }

  return assignment;
}

module.exports = assignTask;
