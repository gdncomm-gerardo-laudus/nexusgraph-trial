import { spawn } from "child_process";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SCRIPT = path.join(__dirname, "../../../scripts/web_search.py");

// Default interpreter: "python" on Windows, "python3" elsewhere. Override with PYTHON_BIN.
const PYTHON_BIN = process.env.PYTHON_BIN || (process.platform === "win32" ? "python" : "python3");
const PROCESS_TIMEOUT = Number(process.env.SEARCH_TIMEOUT_MS) || 30_000;

export class SearchError extends Error {
  constructor(message) {
    super(message);
    this.name = "SearchError";
  }
}

/**
 * Runs web_search.py with the given argv (argv array — never a shell string — so
 * user-supplied queries/URLs cannot inject shell commands). Resolves with parsed
 * JSON from stdout, or rejects with a SearchError carrying the script's stderr.
 */
function runScript(args) {
  return new Promise((resolve, reject) => {
    const child = spawn(PYTHON_BIN, [SCRIPT, ...args], { windowsHide: true });

    let stdout = "";
    let stderr = "";
    let settled = false;

    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      child.kill("SIGKILL");
      reject(new SearchError("Web search timed out"));
    }, PROCESS_TIMEOUT);

    child.stdout.on("data", (d) => (stdout += d));
    child.stderr.on("data", (d) => (stderr += d));

    child.on("error", (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      const hint =
        err.code === "ENOENT"
          ? `Python executable "${PYTHON_BIN}" not found. Install Python 3 and its deps (see server/scripts/requirements.txt), or set PYTHON_BIN.`
          : err.message;
      reject(new SearchError(hint));
    });

    child.on("close", (code) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (code !== 0) {
        return reject(new SearchError(stderr.trim() || `web_search.py exited with code ${code}`));
      }
      try {
        resolve(JSON.parse(stdout));
      } catch {
        reject(new SearchError("Could not parse web_search.py output"));
      }
    });
  });
}

/**
 * PythonSearchProvider — shells out to the Python web_search.py script.
 *
 * Construction is intentionally side-effect free (no process spawned) so that a
 * missing Python install never breaks app startup — failures only surface when a
 * request actually triggers a search/scrape. Selected via SEARCH_MODE=python.
 */
export class PythonSearchProvider {
  constructor() {
    this.mode = "python";
  }

  async search(query, { max = 8 } = {}) {
    const results = await runScript(["search", query, "--max", String(max)]);
    return Array.isArray(results) ? results : [];
  }

  async scrape(url) {
    return runScript(["scrape", url]);
  }
}
