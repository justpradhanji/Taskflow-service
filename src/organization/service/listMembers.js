const { AppDataSource } = require("../../config/data-source");

async function listMembers(orgId) {
  const memberRepo = AppDataSource.getRepository("OrgMember");

  const members = await memberRepo.find({
    where: { org_id: orgId },
    relations: {
      user: true,
    },
    order: { created_at: "ASC" },
  });

  return members.map((member) => ({
    id: member.id,
    org_id: member.org_id,
    user_id: member.user_id,
    role: member.role,
    user: member.user
      ? {
          id: member.user.id,
          name: member.user.name,
          email: member.user.email,
        }
      : null,
  }));
}

module.exports = listMembers;
