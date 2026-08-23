const envToLogger = {
  DEV: {
    transport: {
      target: "pino-pretty",
      options: {
        translateTime: "HH:MM:ss Z",
        ignore: "pid,hostname",
      },
    },
  },
  PROD: true,
  TEST: false,
};

module.exports = {
  envToLogger,
};
