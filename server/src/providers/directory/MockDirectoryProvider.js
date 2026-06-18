import { query } from "../../db/client.js";

/**
 * MockDirectoryProvider — reads from the seeded Postgres database and
 * trims results by the calling user's access scopes.
 *
 * This is the critical permission-first boundary: every method takes
 * `userScopes` and filters out content the user cannot see, mirroring
 * what Microsoft Graph delegated auth returns automatically.
 *
 * Swap point: replace with GraphDirectoryProvider (Microsoft Graph SDK) for Zone 2.
 */
export class MockDirectoryProvider {
  /**
   * Return evidence (contributions + their documents + topics) for a given
   * topic keyword, trimmed to only documents the user's scopes can see.
   */
  async getEvidenceForTopic(topic, userScopes) {
    if (!userScopes || userScopes.length === 0) return [];

    const result = await query(
      `SELECT
         c.id          AS contribution_id,
         c.type        AS contribution_type,
         c.created_at  AS contributed_at,
         e.id          AS employee_id,
         e.name        AS employee_name,
         e.title       AS employee_title,
         t.name        AS team_name,
         d.id          AS document_id,
         d.title       AS document_title,
         d.source_url  AS document_url,
         d.visibility_scope,
         d.updated_at  AS document_updated_at,
         tp.name       AS matched_topic
       FROM contributions c
       JOIN employees e   ON e.id = c.employee_id
       JOIN teams t       ON t.id = e.team_id
       JOIN documents d   ON d.id = c.document_id
       JOIN document_topics dt ON dt.document_id = d.id
       JOIN topics tp     ON tp.id = dt.topic_id
       WHERE
         d.visibility_scope = ANY($1::text[])
         AND (
           tp.name ILIKE $2
           OR d.title ILIKE $2
         )
       ORDER BY c.created_at DESC`,
      [userScopes, `%${topic}%`]
    );

    return result.rows;
  }

  /**
   * Return a single employee profile, only if the user has access to at
   * least some content in that employee's team scope.
   */
  async getEmployee(employeeId, userScopes) {
    const result = await query(
      `SELECT
         e.id, e.name, e.title,
         t.id AS team_id, t.name AS team_name, t.business_unit,
         array_agg(DISTINCT s.scope ORDER BY s.scope) AS scopes
       FROM employees e
       JOIN teams t          ON t.id = e.team_id
       JOIN access_scopes s  ON s.employee_id = e.id
       WHERE e.id = $1 AND e.active = true
       GROUP BY e.id, e.name, e.title, t.id, t.name, t.business_unit`,
      [employeeId]
    );

    const emp = result.rows[0];
    if (!emp) return null;

    // Check the requester has at least one scope that overlaps with what the
    // employee has authored (acts as a proxy for "can the requester see any
    // of their work?").
    const accessible = emp.scopes.some((s) => userScopes.includes(s));
    return accessible ? emp : null;
  }
}
