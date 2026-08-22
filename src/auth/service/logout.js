const AppError = require("../../common/errors/app-error");
const { AppDataSource } = require("../../config/data-source");
const { UserSession } = require("../entity/user-session.entity");
const { hashToken } = require("../utils/token.utils");

async function logoutUser({ refreshToken } = {}) {
  if (!refreshToken) {
    throw new AppError("Missing required fields", "VALIDATION_ERROR", 400);
  }

  const tokenHash = hashToken(refreshToken);
  const sessionRepo = AppDataSource.getRepository(UserSession);

  const session = await sessionRepo.findOneBy({ token_hash: tokenHash });

  if (!session || session.revoked_at) {
    throw new AppError(
      "Invalid or revoked refresh token",
      "AUTH_INVALID_TOKEN",
      401,
    );
  }

  session.revoked_at = new Date();
  await sessionRepo.save(session);

  return { message: "Logged out successfully" };
}

module.exports = logoutUser;
