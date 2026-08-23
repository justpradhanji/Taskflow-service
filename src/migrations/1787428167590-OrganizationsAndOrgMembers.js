/**
 * @typedef {import('typeorm').MigrationInterface} MigrationInterface
 * @typedef {import('typeorm').QueryRunner} QueryRunner
 */

/**
 * @class
 * @implements {MigrationInterface}
 */
module.exports = class OrganizationsAndOrgMembers1787428167590 {
  name = "OrganizationsAndOrgMembers1787428167590";

  /**
   * @param {QueryRunner} queryRunner
   */
  async up(queryRunner) {
    await queryRunner.query(
      `CREATE TYPE "org_members_role_enum" AS ENUM('org_admin', 'member')`
    );

    await queryRunner.query(
      `CREATE TABLE "organizations" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_organizations" PRIMARY KEY ("id"))`
    );

    await queryRunner.query(
      `CREATE TABLE "org_members" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "org_id" uuid NOT NULL, "user_id" uuid NOT NULL, "role" "org_members_role_enum" NOT NULL DEFAULT 'member', "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_org_members" PRIMARY KEY ("id"))`
    );

    await queryRunner.query(
      `ALTER TABLE "org_members" ADD CONSTRAINT "FK_org_members_organization" FOREIGN KEY ("org_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`
    );
    await queryRunner.query(
      `ALTER TABLE "org_members" ADD CONSTRAINT "FK_org_members_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`
    );
  }

  /**
   * @param {QueryRunner} queryRunner
   */
  async down(queryRunner) {
    await queryRunner.query(
      `ALTER TABLE "org_members" DROP CONSTRAINT "FK_org_members_user"`
    );
    await queryRunner.query(
      `ALTER TABLE "org_members" DROP CONSTRAINT "FK_org_members_organization"`
    );
    await queryRunner.query(`DROP TABLE "org_members"`);
    await queryRunner.query(`DROP TABLE "organizations"`);
    await queryRunner.query(`DROP TYPE "org_members_role_enum"`);
  }
};
