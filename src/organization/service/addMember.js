const { AppDataSource } = require("../../config/data-source");
const AppError = require("../../common/errors/app-error");

async function addMember({ email, role = "member" }, orgId) {
  const userRepo = AppDataSource.getRepository("User");
  const memberRepo = AppDataSource.getRepository("OrgMember");

  const user = await userRepo.findOneBy({ email });
  if (!user) {
    throw new AppError(
      "User not found with provided email",
      "USER_NOT_FOUND",
      404,
    );
  }

  const existingMember = await memberRepo.findOneBy({
    org_id: orgId,
    user_id: user.id,
  });

  if (existingMember) {
    throw new AppError(
      "User is already a member of this organization",
      "MEMBER_ALREADY_EXISTS",
      409,
    );
  }

  const newMember = memberRepo.create({
    org_id: orgId,
    user_id: user.id,
    role: role,
  });

  const savedMember = await memberRepo.save(newMember);

  return {
    id: savedMember.id,
    org_id: savedMember.org_id,
    user_id: savedMember.user_id,
    role: savedMember.role,
    created_at: savedMember.created_at,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    },
  };
}

module.exports = addMember;
