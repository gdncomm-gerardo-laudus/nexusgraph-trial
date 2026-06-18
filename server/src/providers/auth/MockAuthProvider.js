import { query } from "../../db/client.js";

/**
 * MockAuthProvider — dummy login for Zone 1 development.
 *
 * Lets the UI present a picker of seeded employees; selecting one "logs in"
 * as that person, returning their id, name, and access scopes.
 *
 * Swap point: replace with EntraAuthProvider (MSAL) when moving to Zone 2.
 */
export class MockAuthProvider {
  async listUsers() {
    const result = await query(
      `SELECT e.id, e.name, e.title, t.name AS team,
              array_agg(s.scope ORDER BY s.scope) AS scopes
       FROM employees e
       JOIN teams t ON t.id = e.team_id
       JOIN access_scopes s ON s.employee_id = e.id
       WHERE e.active = true
       GROUP BY e.id, e.name, e.title, t.name
       ORDER BY e.name`
    );
    return result.rows;
  }

  async authenticate(userId) {
    const result = await query(
      `SELECT e.id, e.name, e.title, t.name AS team,
              array_agg(s.scope ORDER BY s.scope) AS scopes
       FROM employees e
       JOIN teams t ON t.id = e.team_id
       JOIN access_scopes s ON s.employee_id = e.id
       WHERE e.id = $1 AND e.active = true
       GROUP BY e.id, e.name, e.title, t.name`,
      [userId]
    );
    return result.rows[0] || null;
  }
}
