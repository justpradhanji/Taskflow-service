const registerUser = require("./register");
const loginUser = require("./login");
const refreshAccessToken = require("./refresh");
const logoutUser = require("./logout");

module.exports = {
  registerUser,
  loginUser,
  refreshAccessToken,
  logoutUser,
};
