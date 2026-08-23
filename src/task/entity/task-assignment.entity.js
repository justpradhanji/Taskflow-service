const { EntitySchema } = require("typeorm");

const TaskAssignment = new EntitySchema({
  name: "TaskAssignment",
  tableName: "task_assignments",
  columns: {
    id: {
      primary: true,
      type: "uuid",
      generated: "uuid",
    },
    task_id: {
      type: "uuid",
    },
    user_id: {
      type: "uuid",
    },
    assigned_at: {
      type: "timestamp",
      createDate: true,
    },
  },
  relations: {
    task: {
      type: "many-to-one",
      target: "Task",
      joinColumn: { name: "task_id" },
      onDelete: "CASCADE",
    },
    user: {
      type: "many-to-one",
      target: "User",
      joinColumn: { name: "user_id" },
      onDelete: "CASCADE",
    },
  },
});

module.exports = { TaskAssignment };
