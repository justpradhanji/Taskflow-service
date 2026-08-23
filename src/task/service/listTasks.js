const { AppDataSource } = require("../../config/data-source");

async function listTasks(query = {}, orgId) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.max(1, Math.min(100, parseInt(query.limit, 10) || 20));
  const skip = (page - 1) * limit;

  const taskRepo = AppDataSource.getRepository("Task");

  const qb = taskRepo
    .createQueryBuilder("task")
    .innerJoin("task.project", "project")
    .where("project.org_id = :orgId", { orgId })
    .andWhere("task.deleted_at IS NULL")
    .andWhere("project.deleted_at IS NULL");

  if (query.status)
    qb.andWhere("task.status = :status", { status: query.status });

  if (query.priority)
    qb.andWhere("task.priority = :priority", { priority: query.priority });

  if (query.assignee)
    qb.innerJoin(
      "task.assignments",
      "assignment_filter", // alias
      "assignment_filter.user_id = :assignee",
      {
        assignee: query.assignee,
      },
    );

  if (query.due_date_from)
    qb.andWhere("task.due_date >= :due_date_from", {
      due_date_from: new Date(query.due_date_from),
    });

  if (query.due_date_to)
    qb.andWhere("task.due_date <= :due_date_to", {
      due_date_to: new Date(query.due_date_to),
    });

  qb.orderBy("task.created_at", "DESC").skip(skip).take(limit);

  const [data, total] = await qb.getManyAndCount();

  return {
    data,
    total,
    page,
    limit,
  };
}

module.exports = listTasks;
