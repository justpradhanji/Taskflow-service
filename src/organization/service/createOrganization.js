const { AppDataSource } = require("../../config/data-source");

async function createOrganization({ name }, userId) {
  const queryRunner = AppDataSource.createQueryRunner();
  await queryRunner.connect();
  await queryRunner.startTransaction();

  try {
    const orgRepo = queryRunner.manager.getRepository("Organization");
    const memberRepo = queryRunner.manager.getRepository("OrgMember");

    const newOrg = orgRepo.create({ name: name.trim() });
    const savedOrg = await orgRepo.save(newOrg);

    const newMember = memberRepo.create({
      org_id: savedOrg.id,
      user_id: userId,
      role: "org_admin",
    });
    const savedMember = await memberRepo.save(newMember);

    await queryRunner.commitTransaction();

    return {
      id: savedOrg.id,
      name: savedOrg.name,
      created_at: savedOrg.created_at,
      updated_at: savedOrg.updated_at,
      membership: {
        id: savedMember.id,
        role: savedMember.role,
        created_at: savedMember.created_at,
      },
    };
  } catch (err) {
    await queryRunner.rollbackTransaction();
    throw err;
  } finally {
    await queryRunner.release();
  }
}

module.exports = createOrganization;
