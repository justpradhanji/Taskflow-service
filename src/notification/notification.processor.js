const { AppDataSource } = require("../config/data-source");
const { sendMockEmail } = require("./notification.service");

async function processNotificationJob(job) {
  const { taskId, userId } = job.data;

  const taskRepo = AppDataSource.getRepository("Task");
  const userRepo = AppDataSource.getRepository("User");

  const taskPromise = taskRepo.findOne({
    where: { id: taskId },
    relations: { project: true },
  });
  const userPromise = userRepo.findOneBy({ id: userId });

  const [task, user] = await Promise.all([taskPromise, userPromise]);

  if (!task) {
    throw new Error(`Task with ID ${taskId} not found or deleted`);
  }
  if (!user) {
    throw new Error(`User with ID ${userId} not found or deleted`);
  }

  const projectName = task.project ? task.project.name : "Unassigned Project";
  const subject = `You've been assigned: ${task.title}`;
  const body = `Hi ${user.name}, you've been assigned to "${task.title}" in project "${projectName}".`;

  await sendMockEmail({
    to: user.email,
    subject,
    body,
  });

  return {
    sent: true,
    to: user.email,
    taskTitle: task.title,
  };
}

module.exports = {
  processNotificationJob,
};
