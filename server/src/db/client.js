import "dotenv/config";
import pg from "pg";

const { Pool } = pg;

const USE_PGLITE = process.env.USE_PGLITE === "true";

// --- Postgres (pg pool) ---
let _pool = null;
function getPool() {
  if (!_pool) {
    _pool = new Pool({
      connectionString: process.env.DATABASE_URL || "postgresql://postgres:postgres@localhost:5432/nexusgraph",
    });
  }
  return _pool;
}

// --- PGLite ---
let _pglite = null;
async function getPGLite() {
  if (!_pglite) {
    const { initPGLite } = await import("./pglite-setup.js");
    _pglite = await initPGLite();
  }
  return _pglite;
}

// --- Unified query interface ---
export async function query(text, params) {
  if (USE_PGLITE) {
    const db = await getPGLite();
    return db.query(text, params);
  }
  return getPool().query(text, params);
}

export async function end() {
  if (USE_PGLITE) {
    const { closePGLite } = await import("./pglite-setup.js");
    await closePGLite();
    _pglite = null;
  } else if (_pool) {
    await _pool.end();
    _pool = null;
  }
}

// Legacy compat: some files do `import pool from './client.js'; pool.end()`
const pool = { end };
export default pool;
