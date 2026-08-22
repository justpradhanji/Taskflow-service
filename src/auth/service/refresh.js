const AppError = require("../../common/errors/app-error");
const { AppDataSource } = require("../../config/data-source");
const { UserSession } = require("../entity/user-session.entity");
const {
  generateAccessToken,
  generateRefreshToken,
  hashToken,
} = require("../utils/token.utils");

async function refreshAccessToken({ refreshToken } = {}) {
  if (!refreshToken) {
    throw new AppError("Missing required fields", "VALIDATION_ERROR", 400);
  }

  const tokenHash = hashToken(refreshToken);
  const sessionRepo = AppDataSource.getRepository(UserSession);

  const session = await sessionRepo.findOne({
    where: { token_hash: tokenHash },
    relations: ["user"],
  });

  if (!session || session.revoked_at) {
    throw new AppError(
      "Invalid or revoked refresh token",
      "AUTH_INVALID_TOKEN",
      401,
    );
  }

  if (new Date(session.expires_at) < new Date()) {
    throw new AppError("Refresh token expired", "AUTH_TOKEN_EXPIRED", 401);
  }

  // Revoke current session
  session.revoked_at = new Date();
  await sessionRepo.save(session);

  // Generate new tokens
  const newAccessToken = generateAccessToken(session.user.id);
  const newRefreshToken = generateRefreshToken();
  const newTokenHash = hashToken(newRefreshToken);

  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const newSession = sessionRepo.create({
    token_hash: newTokenHash,
    expires_at: expiresAt,
    user: session.user,
  });

  await sessionRepo.save(newSession);

  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
  };
}

module.exports = refreshAccessToken;
