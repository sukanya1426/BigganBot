import { Sequelize } from "sequelize";
import { env } from "./environment";

export const sequelize = new Sequelize(env.databaseUrl, {
  dialect: "postgres",
  logging: env.nodeEnv === "development" ? console.log : false
});
