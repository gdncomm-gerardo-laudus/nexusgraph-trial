import "dotenv/config";
import { query, end } from "./client.js";
import { runSeed } from "./seed-data.js";

async function seed() {
  console.log("Seeding database…");
  await runSeed(query);
  console.log("Seed complete.");
  await end();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
