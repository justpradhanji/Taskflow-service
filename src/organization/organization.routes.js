const orgControllers = require("./controller");
const { requireOrgAdmin } = require("../common/hooks/validateUser");

async function organizationRoutes(fastify, options) {
  fastify.route({
    method: "POST",
    url: "/",
    schema: {
      tags: ["Organizations"],
      summary: "Create a new organization",
      body: {
        type: "object",
        required: ["name"],
        properties: {
          name: { type: "string", minLength: 1 },
        },
      },
    },
    handler: orgControllers.createOrganizationController,
  });

  fastify.route({
    method: "POST",
    url: "/members",
    preHandler: requireOrgAdmin,
    schema: {
      tags: ["Organizations"],
      summary: "Add a member to organization",
      body: {
        type: "object",
        required: ["email"],
        properties: {
          email: { type: "string", format: "email" },
          role: { type: "string", enum: ["org_admin", "member"] },
        },
      },
    },
    handler: orgControllers.addMemberController,
  });

  fastify.route({
    method: "GET",
    url: "/members",
    schema: {
      tags: ["Organizations"],
      summary: "List all members organization",
    },
    handler: orgControllers.listMembersController,
  });
}

module.exports = organizationRoutes;
