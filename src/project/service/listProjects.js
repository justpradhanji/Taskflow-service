const { IsNull } = require("typeorm");
const { AppDataSource } = require("../../config/data-source");

async function listProjects(query = {}, orgId) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.max(1, Math.min(100, parseInt(query.limit, 10) || 20));
  const skip = (page - 1) * limit;

  const projectRepo = AppDataSource.getRepository("Project");

  const [data, total] = await projectRepo.findAndCount({
    where: {
      org_id: orgId,
      deleted_at: IsNull(),
    },
    order: { created_at: "DESC" },
    take: limit,
    skip: skip,
  });

  return {
    data,
    total,
    page,
    limit,
  };
}

module.exports = listProjects;
