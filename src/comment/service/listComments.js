const { AppDataSource } = require("../../config/data-source");
const AppError = require("../../common/errors/app-error");

async function listComments({ taskId, query = {}, orgId }) {
  const commentRepo = AppDataSource.getRepository("Comment");
  const taskRepo = AppDataSource.getRepository("Task");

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

  // 2. Parse pagination parameters
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.max(1, Math.min(100, parseInt(query.limit, 10) || 20));
  const skip = (page - 1) * limit;

  // 3. Query comments for task_id, joined with User author info, ORDER BY created_at ASC

  const [comments, total] = await commentRepo
    .createQueryBuilder("comment")
    .leftJoin("comment.user", "user")
    .addSelect(["user.id", "user.name", "user.email"])
    .where("comment.task_id = :taskId", { taskId })
    .orderBy("comment.created_at", "ASC")
    .skip(skip)
    .take(limit)
    .getManyAndCount();

  return {
    data: comments,
    total,
    page,
    limit,
  };
}

module.exports = listComments;
