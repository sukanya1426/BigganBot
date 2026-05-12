const path = require("path");

require("dotenv").config({ path: path.resolve(__dirname, ".env") });

const base = {
  url: process.env.DATABASE_URL,
  dialect: "postgres",
  logging: process.env.NODE_ENV === "development" ? console.log : false
};

module.exports = {
  development: base,
  test: base,
  production: base
};
