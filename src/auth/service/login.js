const bcrypt = require("bcrypt");
const AppError = require("../../common/errors/app-error");
const { AppDataSource } = require("../../config/data-source");
const { User } = require("../../user/user.entity");
const { UserSession } = require("../entity/user-session.entity");
const {
  generateAccessToken,
  generateRefreshToken,
  hashToken,
} = require("../utils/token.utils");
const { getUserOrgContext } = require("../utils/getUserOrgContext");

async function loginUser({ email, password } = {}) {
  const userRepo = AppDataSource.getRepository(User);
  const sessionRepo = AppDataSource.getRepository(UserSession);

  const user = await userRepo.findOneBy({ email });

  const isPasswordValid = user
    ? await bcrypt.compare(password, user.password_hash)
    : false;

  if (!user || !isPasswordValid) {
    throw new AppError(
      "Invalid email or password",
      "AUTH_INVALID_CREDENTIALS",
      401,
    );
  }

  const { orgId, role } = await getUserOrgContext(user.id);

  const accessToken = generateAccessToken(user.id, orgId, role);
  const refreshToken = generateRefreshToken();
  const token_hash = hashToken(refreshToken);

  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  const newSession = sessionRepo.create({
    token_hash,
    expires_at: expiresAt,
    user,
  });

  await sessionRepo.save(newSession);

  return {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    },
  };
}

module.exports = loginUser;
