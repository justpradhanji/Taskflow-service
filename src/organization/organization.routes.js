const orgControllers = require("./controller");
const {
  requireOrgContext,
  requireOrgAdmin,
} = require("../common/hooks/validateUser");
const addMemberSchema = require("./schema/addMember.schema");
const listMembersSchema = require("./schema/listMembers.schema");

async function organizationRoutes(fastify, options) {
  fastify.route({
    method: "POST",
    url: "/members",
    preHandler: [requireOrgContext, requireOrgAdmin],
    schema: addMemberSchema,
    handler: orgControllers.addMemberController,
  });

  fastify.route({
    method: "GET",
    url: "/members",
    preHandler: requireOrgContext,
    schema: listMembersSchema,
    handler: orgControllers.listMembersController,
  });
}

module.exports = organizationRoutes;
