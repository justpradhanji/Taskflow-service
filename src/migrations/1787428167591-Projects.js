/**
 * @typedef {import('typeorm').MigrationInterface} MigrationInterface
 * @typedef {import('typeorm').QueryRunner} QueryRunner
 */

/**
 * @class
 * @implements {MigrationInterface}
 */
module.exports = class Projects1787428167591 {
  name = "Projects1787428167591";

  /**
   * @param {QueryRunner} queryRunner
   */
  async up(queryRunner) {
    await queryRunner.query(
      `CREATE TABLE "projects" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "org_id" uuid NOT NULL, "name" character varying NOT NULL, "description" text, "deleted_at" TIMESTAMP, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_projects" PRIMARY KEY ("id"))`,
    );

    // Multi-tenant boundary index on org_id
    await queryRunner.query(
      `CREATE INDEX "IDX_PROJECT_ORG_ID" ON "projects" ("org_id")`,
    );

    await queryRunner.query(
      `ALTER TABLE "projects" ADD CONSTRAINT "FK_projects_organization" FOREIGN KEY ("org_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
  }

  /**
   * @param {QueryRunner} queryRunner
   */
  async down(queryRunner) {
    await queryRunner.query(
      `ALTER TABLE "projects" DROP CONSTRAINT "FK_projects_organization"`,
    );
    await queryRunner.query(`DROP INDEX "IDX_PROJECT_ORG_ID"`);
    await queryRunner.query(`DROP TABLE "projects"`);
  }
};
