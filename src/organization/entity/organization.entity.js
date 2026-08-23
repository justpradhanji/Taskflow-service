const { EntitySchema } = require("typeorm");

const Organization = new EntitySchema({
  name: "Organization",
  tableName: "organizations",
  columns: {
    id: {
      primary: true,
      type: "uuid",
      generated: "uuid",
    },
    name: {
      type: "varchar",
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
    members: {
      type: "one-to-many",
      target: "OrgMember",
      inverseSide: "organization",
    },
  },
});

module.exports = { Organization };
