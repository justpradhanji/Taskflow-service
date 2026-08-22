require("reflect-metadata");
require("dotenv").config();
const { DataSource } = require("typeorm");

const AppDataSource = new DataSource({
  type: "postgres",
  host: process.env.PG_HOST || "localhost",
  port: parseInt(process.env.PG_PORT, 10),
  username: process.env.PG_USER,
  password: process.env.PG_PASSWORD,
  database: process.env.PG_DB,
  synchronize: false,
  logging: process.env.NODE_ENV === "DEV",
  entities: [__dirname + "/../**/*.entity.js"],
  migrations: [__dirname + "/../migrations/*.{js,ts}"],
  extra: {
    max: 5,
  },
});

module.exports = { AppDataSource };
