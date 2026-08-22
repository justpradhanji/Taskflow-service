const { EntitySchema } = require("typeorm");

const UserSession = new EntitySchema({
  name: "UserSession",
  tableName: "user_sessions",
  columns: {
    id: {
      primary: true,
      type: "uuid",
      generated: "uuid",
    },
    token_hash: {
      type: "varchar",
      unique: true,
    },
    expires_at: {
      type: "timestamp",
    },
    revoked_at: {
      type: "timestamp",
      nullable: true,
    },
    created_at: {
      type: "timestamp",
      createDate: true,
    },
  },
  relations: {
    user: {
      target: "User",
      type: "many-to-one",
      joinColumn: {
        name: "user_id",
      },
      onDelete: "CASCADE",
    },
  },
});

module.exports = { UserSession };
