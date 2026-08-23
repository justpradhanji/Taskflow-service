const AppError = require("../../common/errors/app-error");
const { AppDataSource } = require("../../config/data-source");
const { UserSession } = require("../entity/user-session.entity");
const { hashToken } = require("../utils/token.utils");

async function logoutUser({ refreshToken } = {}) {
  const sessionRepo = AppDataSource.getRepository(UserSession);

  const tokenHash = hashToken(refreshToken);

  const currentSession = await sessionRepo.findOneBy({ token_hash: tokenHash });

  if (!currentSession || currentSession.revoked_at) {
    throw new AppError(
      "Invalid or revoked refresh token",
      "AUTH_INVALID_TOKEN",
      401,
    );
  }

  currentSession.revoked_at = new Date();
  await sessionRepo.save(currentSession);

  return { message: "Logged out successfully" };
}

module.exports = logoutUser;
