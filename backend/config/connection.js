require("dotenv").config();

// The shop's clock. Set on both ends, so order times and daily reports are
// right wherever the server and database run.
const TIME_ZONE = "+05:30";

// Connection settings shared by the API and scripts/setup-db.js.
const connectionOptions = () => ({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASS || "",
  timezone: TIME_ZONE,
  // Hosted databases such as TiDB Cloud only accept encrypted connections.
  ...(process.env.DB_SSL === "true" && {
    ssl: { minVersion: "TLSv1.2", rejectUnauthorized: true },
  }),
});

module.exports = { connectionOptions, TIME_ZONE };
