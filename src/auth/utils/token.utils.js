const crypto = require("crypto");
const jwt = require("jsonwebtoken");

function generateAccessToken(userId) {
  const secret = process.env.JWT_ACCESS_SECRET || "default_secret";
  const id = typeof userId === "object" ? userId.id : userId;
  return jwt.sign({ userId: id }, secret, { expiresIn: "15m" });
}

function verifyAccessToken(token) {
  const secret = process.env.JWT_ACCESS_SECRET || "default_secret";
  return jwt.verify(token, secret);
}

function generateRefreshToken() {
  return crypto.randomBytes(40).toString("hex");
}

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

module.exports = {
  generateAccessToken,
  verifyAccessToken,
  generateRefreshToken,
  hashToken,
};
