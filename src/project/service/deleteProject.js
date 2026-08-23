const { IsNull } = require("typeorm");
const { AppDataSource } = require("../../config/data-source");
const AppError = require("../../common/errors/app-error");

async function deleteProject(id, orgId) {
  const projectRepo = AppDataSource.getRepository("Project");

  const project = await projectRepo.findOne({
    where: {
      id,
      org_id: orgId,
      deleted_at: IsNull(),
    },
  });

  if (!project) {
    throw new AppError("Project not found", "PROJECT_NOT_FOUND", 404);
  }

  project.deleted_at = new Date();
  await projectRepo.save(project);

  return { message: "Project deleted successfully", id };
}

module.exports = deleteProject;
