const crypto = require("crypto");
const jwt = require("jsonwebtoken");

function generateAccessToken(userId) {
  const secret = process.env.JWT_ACCESS_SECRET;
  return jwt.sign({ userId }, secret, { expiresIn: "15m" });
}

function verifyAccessToken(token) {
  const secret = process.env.JWT_ACCESS_SECRET;
  return jwt.verify(token, secret);
}

function generateRefreshToken() {
  return crypto.randomUUID();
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
