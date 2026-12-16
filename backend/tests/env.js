// Tests always use their own database, never the development one.
require("dotenv").config({ quiet: true });
process.env.DB_NAME = "genstore_test";
// The test connection can differ from the app's: TEST_DB_PORT, TEST_DB_USER, ...
for (const key of ["HOST", "PORT", "USER", "PASS"])
  if (process.env[`TEST_DB_${key}`] !== undefined)
    process.env[`DB_${key}`] = process.env[`TEST_DB_${key}`];
process.env.JWT_SECRET = "test-secret";
process.env.ADMIN_EMAIL = "admin@genstore.local";
process.env.ADMIN_PASSWORD = "admin123";
