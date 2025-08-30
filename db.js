// db.js
const mariadb = require("mariadb");

const pool = mariadb.createPool({
  host: "localhost",
  user: "root",        // <-- set yours
  password: "",// <-- set yours
  database: "cinema_app",
  connectionLimit: 5
});

module.exports = pool;
