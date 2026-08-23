const AppError = require("../errors/app-error");

function errorHandler(error, request, reply) {
  if (error.validation) {
    return reply.status(400).send({
      error: error.message,
      code: "VALIDATION_ERROR",
      details: { validation: error.validation },
    });
  }

  if (error instanceof AppError) {
    return reply.status(error.statusCode).send({
      error: error.message,
      code: error.code,
      details: error.details,
    });
  }

  if (error.statusCode && error.statusCode < 500) {
    return reply.status(error.statusCode).send({
      error: error.message,
      code: error.code || "BAD_REQUEST",
      details: error.details || {},
    });
  }

  request.log.error(error);
  return reply.status(500).send({
    error: "Internal server error",
    code: "INTERNAL_ERROR",
    details: {},
  });
}

module.exports = errorHandler;
