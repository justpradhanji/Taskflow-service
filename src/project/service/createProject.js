const { AppDataSource } = require("../../config/data-source");

async function createProject({ name, description }, orgId) {
  const projectRepo = AppDataSource.getRepository("Project");

  const project = projectRepo.create({
    name: name.trim(),
    description: description ? description.trim() : null,
    org_id: orgId,
  });

  const savedProject = await projectRepo.save(project);
  return savedProject;
}

module.exports = createProject;
