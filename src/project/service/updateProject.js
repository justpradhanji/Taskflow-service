const { IsNull } = require("typeorm");
const { AppDataSource } = require("../../config/data-source");
const AppError = require("../../common/errors/app-error");

async function updateProject(id, { name, description }, orgId) {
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

  if (name !== undefined) {
    if (!name.trim()) {
      throw new AppError("Project name cannot be empty", "INVALID_INPUT", 400);
    }
    project.name = name.trim();
  }

  if (description !== undefined) {
    project.description = description ? description.trim() : null;
  }

  const updatedProject = await projectRepo.save(project);
  return updatedProject;
}

module.exports = updateProject;
