const createTask = require("./createTask");
const getTask = require("./getTask");
const listTasks = require("./listTasks");
const updateTask = require("./updateTask");
const deleteTask = require("./deleteTask");
const assignTask = require("./assignTask");
const unassignTask = require("./unassignTask");
const getDashboard = require("./getDashboard");
const getOrgScopedTask = require("./getOrgScopedTask");

module.exports = {
  createTask,
  getTask,
  listTasks,
  updateTask,
  deleteTask,
  assignTask,
  unassignTask,
  getDashboard,
  getOrgScopedTask,
};
