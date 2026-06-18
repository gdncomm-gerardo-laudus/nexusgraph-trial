import { PGlite } from "@electric-sql/pglite";
import { schemaSQL } from "./schema.js";
import { runSeed, ensureSampleProject } from "./seed-data.js";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let instance = null;

export async function initPGLite() {
  if (instance) return instance;

  const dataDir = process.env.PGLITE_DATA_DIR
    || path.join(__dirname, "../../../data/nexusgraph-dev");

  // "memory://" is an in-memory DB (used by tests) — no directory to create.
  if (!dataDir.startsWith("memory")) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  console.log(`[pglite] Starting embedded Postgres at ${dataDir}`);
  const db = new PGlite(dataDir);

  // Run schema — idempotent (IF NOT EXISTS)
  await db.exec(schemaSQL);

  // Auto-seed on first run
  const { rows } = await db.query("SELECT COUNT(*) AS count FROM employees");
  if (parseInt(rows[0].count) === 0) {
    console.log("[pglite] Seeding dev database…");
    await runSeed((sql, params) => db.query(sql, params));
    console.log("[pglite] Dev database ready.");
  } else {
    console.log(`[pglite] Dev database ready (${rows[0].count} employees found).`);
  }

  // Idempotent — ensures the sample project exists even on an already-seeded DB.
  await ensureSampleProject((sql, params) => db.query(sql, params));

  instance = db;
  return db;
}

export async function closePGLite() {
  if (instance) {
    await instance.close();
    instance = null;
  }
}
