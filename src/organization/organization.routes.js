const orgControllers = require("./controller");
const {
  requireOrgContext,
  requireOrgAdmin,
} = require("../common/hooks/validateUser");

async function organizationRoutes(fastify, options) {
  fastify.route({
    method: "POST",
    url: "/members",
    preHandler: [requireOrgContext, requireOrgAdmin],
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
    preHandler: requireOrgContext,
    schema: {
      tags: ["Organizations"],
      summary: "List all members in organization",
    },
    handler: orgControllers.listMembersController,
  });
}

module.exports = organizationRoutes;
