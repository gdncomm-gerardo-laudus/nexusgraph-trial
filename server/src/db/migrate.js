import "dotenv/config";
import { query, end } from "./client.js";
import { schemaSQL } from "./schema.js";

async function migrate() {
  console.log("Running migrations…");
  await query(schemaSQL);
  console.log("Migrations complete.");
  await end();
}

migrate().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
