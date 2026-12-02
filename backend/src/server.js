const app = require("./app");
const env = require("./config/env");
const { connectDatabase } = require("./config/db");

async function start() {
  await connectDatabase(env.mongoUri);
  app.listen(env.port, () => console.log(`API listening on port ${env.port}`));
}

start().catch((error) => {
  console.error("Server startup failed:", error.message);
  process.exit(1);
});
