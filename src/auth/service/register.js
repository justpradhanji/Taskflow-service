const bcrypt = require("bcrypt");
const AppError = require("../../common/errors/app-error");
const { AppDataSource } = require("../../config/data-source");
const { User } = require("../../user/user.entity");

async function registerUser({ name, email, password } = {}) {
  if (!name || !email || !password) {
    throw new AppError("Missing required fields", "VALIDATION_ERROR", 400);
  }

  const userRepo = AppDataSource.getRepository(User);
  const existingUser = await userRepo.findOneBy({ email });

  if (existingUser) {
    throw new AppError("Email already taken", "AUTH_EMAIL_EXISTS", 409);
  }

  const password_hash = await bcrypt.hash(password, 12);
  const newUser = userRepo.create({
    name,
    email,
    password_hash,
  });

  const savedUser = await userRepo.save(newUser);

  return {
    id: savedUser.id,
    name: savedUser.name,
    email: savedUser.email,
    created_at: savedUser.created_at,
  };
}

module.exports = registerUser;
