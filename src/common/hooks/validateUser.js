const AppError = require("../errors/app-error");
const { AppDataSource } = require("../../config/data-source");
const { verifyAccessToken } = require("../../auth/utils/token.utils");

const publicRoutes = [
  "/auth/register",
  "/auth/login",
  "/auth/refresh",
  "/auth/logout",
];

function validateAndReturnAuthHeader(headers) {
  const authorization = headers["authorization"] || headers.authorization;

  if (!authorization || !authorization.startsWith("Bearer ")) {
    throw new AppError(
      "Authorization header missing or malformed",
      "AUTH_MISSING_TOKEN",
      401,
    );
  }
  const token = authorization.split(" ")[1];

  if (!token) {
    throw new AppError("Access token missing", "AUTH_MISSING_TOKEN", 401);
  }

  return token;
}

async function validateUser(request, reply) {
  const { routeOptions, header } = request;

  if (publicRoutes.includes(routeOptions.url)) return;
  const token = validateAndReturnAuthHeader(header);

  const orgMemberRepo = AppDataSource.getRepository("OrgMember");

  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch (err) {
    throw new AppError(
      "Invalid or expired access token",
      "AUTH_INVALID_TOKEN",
      401,
    );
  }

  const userId = decoded?.userId;
  if (!userId)
    throw new AppError(
      "Invalid access token payload",
      "AUTH_INVALID_TOKEN",
      401,
    );

  const member = await orgMemberRepo.findOne({
    where: { user_id: userId },
  });

  const isCreateOrgRoute =
    (request.url === "/organizations" ||
      request.routerPath === "/organizations" ||
      request.url.endsWith("/organizations")) &&
    request.method === "POST";

  if (!member && !isCreateOrgRoute) {
    throw new AppError(
      "User does not belong to any organization",
      "AUTH_NO_ORGANIZATION",
      403,
    );
  }

  request.authUser = { id: userId };
  request.orgId = member ? member.org_id : null;
  request.orgRole = member ? member.role : null;
}

async function requireOrgAdmin(request, reply) {
  if (request.orgRole !== "org_admin") {
    throw new AppError(
      "Admin access required for this operation",
      "FORBIDDEN_ADMIN_ONLY",
      403,
    );
  }
}

module.exports = {
  validateUser,
  requireOrgAdmin,
};
