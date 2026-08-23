const { AppDataSource } = require("../../config/data-source");

async function getUserOrgContext(userId) {
  const orgMemberRepo = AppDataSource.getRepository("OrgMember");
  const member = await orgMemberRepo.findOne({
    where: { user_id: userId },
    order: { created_at: "ASC" },
  });

  if (!member) {
    return {
      orgId: null,
      role: null,
    };
  }

  return {
    orgId: member.org_id,
    role: member.role,
  };
}

module.exports = { getUserOrgContext };
