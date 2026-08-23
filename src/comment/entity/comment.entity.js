const { EntitySchema } = require("typeorm");

const Comment = new EntitySchema({
  name: "Comment",
  tableName: "comments",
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
    content: {
      type: "text",
      nullable: false,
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
      onDelete: "RESTRICT",
    },
  },
});

module.exports = { Comment };
