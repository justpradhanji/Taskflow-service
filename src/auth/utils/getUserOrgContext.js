const AppError = require("../../common/errors/app-error");
const { AppDataSource } = require("../../config/data-source");

async function getUserOrgContext(userId) {
  const orgMemberRepo = AppDataSource.getRepository("OrgMember");
  const member = await orgMemberRepo.findOne({
    where: { user_id: userId },
    order: { created_at: "ASC" },
  });

  if (!member) {
    throw new AppError(
      "User is not part of any organization",
      "AUTH_NO_ORGANIZATION",
      403,
    );
  }

  return {
    orgId: member.org_id,
    role: member.role,
  };
}

module.exports = { getUserOrgContext };
