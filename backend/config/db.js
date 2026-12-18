const mysql = require("mysql2/promise");
const { connectionOptions, TIME_ZONE } = require("./connection");

const pool = mysql.createPool({
  ...connectionOptions(),
  database: process.env.DB_NAME || "genstore",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  decimalNumbers: true, // prices as numbers, not strings
});
// Queued on the new connection, so it runs before any other query.
pool.pool.on("connection", (conn) => conn.query(`SET time_zone = '${TIME_ZONE}'`));

module.exports = pool;
