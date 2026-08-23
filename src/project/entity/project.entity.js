const { EntitySchema } = require("typeorm");

const Project = new EntitySchema({
  name: "Project",
  tableName: "projects",
  columns: {
    id: {
      primary: true,
      type: "uuid",
      generated: "uuid",
    },
    org_id: {
      type: "uuid",
    },
    name: {
      type: "varchar",
    },
    description: {
      type: "text",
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
  indices: [
    {
      name: "IDX_PROJECT_ORG_ID",
      columns: ["org_id"],
    },
  ],
  relations: {
    organization: {
      type: "many-to-one",
      target: "Organization",
      joinColumn: { name: "org_id" },
      onDelete: "RESTRICT",
    },
    tasks: {
      type: "one-to-many",
      target: "Task",
      inverseSide: "project",
    },
  },
});

module.exports = { Project };
