const { IsNull } = require("typeorm");
const { AppDataSource } = require("../../config/data-source");
const AppError = require("../../common/errors/app-error");

async function getDashboard(projectId, orgId) {
  const projectRepo = AppDataSource.getRepository("Project");
  const taskRepo = AppDataSource.getRepository("Task");

  const project = await projectRepo.findOne({
    where: {
      id: projectId,
      org_id: orgId,
      deleted_at: IsNull(),
    },
  });

  if (!project) {
    throw new AppError("Project not found", "PROJECT_NOT_FOUND", 404);
  }

  const rawCounts = await taskRepo
    .createQueryBuilder("task")
    .select("task.status", "status")
    .addSelect("COUNT(task.id)", "count")
    .where("task.project_id = :projectId", { projectId })
    .andWhere("task.deleted_at IS NULL")
    .groupBy("task.status")
    .getRawMany();

  const dashboard = {
    todo: 0,
    in_progress: 0,
    review: 0,
    done: 0,
  };

  for (const row of rawCounts) {
    if (row.status in dashboard) {
      dashboard[row.status] = parseInt(row.count, 10);
    }
  }

  return dashboard;
}

module.exports = getDashboard;
