const { EntitySchema } = require("typeorm");

const OrgMember = new EntitySchema({
  name: "OrgMember",
  tableName: "org_members",
  columns: {
    id: {
      primary: true,
      type: "uuid",
      generated: "uuid",
    },
    org_id: {
      type: "uuid",
    },
    user_id: {
      type: "uuid",
    },
    role: {
      type: "enum",
      enum: ["org_admin", "member"],
      default: "member",
    },
    created_at: {
      type: "timestamp",
      createDate: true,
    },
  },
  relations: {
    organization: {
      type: "many-to-one",
      target: "Organization",
      joinColumn: { name: "org_id" },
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

module.exports = { OrgMember };
