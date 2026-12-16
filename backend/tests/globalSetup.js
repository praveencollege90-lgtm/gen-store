require("./env");
const { setupDatabase } = require("../scripts/setup-db");

// Rebuilds genstore_test with the sample products but no orders.
module.exports = () => setupDatabase({ reset: true, activity: false });
