const app = require("./app");
const env = require("./config/env");
const { connectDatabase } = require("./config/db");
const Admin = require("./models/Admin");

async function start() {
  await connectDatabase(env.mongoUri);
  const migration = await Admin.updateMany(
    { role: { $nin: ["super_admin", "media_admin"] } },
    { $set: { role: "media_admin" } },
  );
  if (migration.modifiedCount > 0) {
    console.log(`Converted ${migration.modifiedCount} legacy administrator account(s) to media_admin`);
  }
  app.listen(env.port, () => console.log(`API listening on port ${env.port}`));
}

start().catch((error) => {
  console.error("Server startup failed:", error.message);
  process.exit(1);
});
