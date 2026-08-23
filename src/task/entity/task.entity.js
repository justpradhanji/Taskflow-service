const { EntitySchema } = require("typeorm");

const Task = new EntitySchema({
  name: "Task",
  tableName: "tasks",
  columns: {
    id: {
      primary: true,
      type: "uuid",
      generated: "uuid",
    },
    project_id: {
      type: "uuid",
    },
    title: {
      type: "varchar",
    },
    description: {
      type: "text",
      nullable: true,
    },
    status: {
      type: "enum",
      enum: ["todo", "in_progress", "review", "done"],
      default: "todo",
    },
    priority: {
      type: "enum",
      enum: ["low", "medium", "high", "urgent"],
      default: "medium",
    },
    due_date: {
      type: "timestamp",
      nullable: true,
    },
    deleted_at: {
      type: "timestamp",
      nullable: true,
    },
    created_at: {
      type: "timestamp",
      createDate: true,
    },
    updated_at: {
      type: "timestamp",
      updateDate: true,
    },
  },
  relations: {
    project: {
      type: "many-to-one",
      target: "Project",
      joinColumn: { name: "project_id" },
      onDelete: "CASCADE",
    },
    assignments: {
      type: "one-to-many",
      target: "TaskAssignment",
      inverseSide: "task",
    },
  },
});

module.exports = { Task };
