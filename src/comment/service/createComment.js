const { AppDataSource } = require("../../config/data-source");
const AppError = require("../../common/errors/app-error");

async function createComment({ taskId, content, userId, orgId }) {
  const taskRepo = AppDataSource.getRepository("Task");
  const commentRepo = AppDataSource.getRepository("Comment");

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

  const comment = commentRepo.create({
    task_id: taskId,
    user_id: userId,
    content: content.trim(),
  });

  const savedComment = await commentRepo.save(comment);

  return savedComment;
}

module.exports = createComment;
