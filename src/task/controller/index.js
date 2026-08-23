const createTaskController = require("./createTask");
const getTaskController = require("./getTask");
const listTasksController = require("./listTasks");
const updateTaskController = require("./updateTask");
const deleteTaskController = require("./deleteTask");
const assignTaskController = require("./assignTask");
const unassignTaskController = require("./unassignTask");
const getDashboardController = require("./getDashboard");

module.exports = {
  createTaskController,
  getTaskController,
  listTasksController,
  updateTaskController,
  deleteTaskController,
  assignTaskController,
  unassignTaskController,
  getDashboardController,
};
