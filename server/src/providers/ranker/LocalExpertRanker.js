/**
 * LocalExpertRanker — Zone 1 deterministic expert ranking.
 *
 * Scores each employee by:
 *   - Contribution type weight (author > editor > reviewer > commenter)
 *   - Recency decay: contributions decay by half every 90 days
 *
 * Returns ranked experts, each with: confidence, freshness, cited evidence,
 * and a templated "why this person matched" explanation — honoring the PRD
 * guarantees without any external LLM call.
 *
 * Swap point: replace with AzureOpenAIRanker for richer summaries (Zone 2).
 */

const TYPE_WEIGHT = { author: 4, editor: 2, reviewer: 1.5, commenter: 1 };
const DECAY_HALF_LIFE_DAYS = 90;

function recencyScore(contributedAt) {
  const ageMs = Date.now() - new Date(contributedAt).getTime();
  const ageDays = ageMs / (1000 * 60 * 60 * 24);
  return Math.pow(0.5, ageDays / DECAY_HALF_LIFE_DAYS);
}

function freshnessLabel(contributedAt) {
  const ageDays = (Date.now() - new Date(contributedAt).getTime()) / (1000 * 60 * 60 * 24);
  if (ageDays < 14) return "recent";
  if (ageDays < 60) return "moderate";
  return "stale";
}

function confidenceLabel(score) {
  if (score >= 6) return "high";
  if (score >= 2.5) return "medium";
  return "low";
}

function buildWhyExplanation(employeeName, citations, topic) {
  const authorDocs = citations.filter((c) => c.contribution_type === "author");
  const reviewDocs = citations.filter((c) => c.contribution_type === "reviewer" || c.contribution_type === "editor");

  const parts = [];
  if (authorDocs.length > 0) {
    parts.push(`authored ${authorDocs.length} document${authorDocs.length > 1 ? "s" : ""} on ${topic}`);
  }
  if (reviewDocs.length > 0) {
    parts.push(`reviewed or edited ${reviewDocs.length} related document${reviewDocs.length > 1 ? "s" : ""}`);
  }
  if (parts.length === 0) {
    parts.push(`commented on documents related to ${topic}`);
  }

  const mostRecent = citations.reduce((a, b) =>
    new Date(a.contributed_at) > new Date(b.contributed_at) ? a : b
  );
  const daysAgo = Math.round(
    (Date.now() - new Date(mostRecent.contributed_at).getTime()) / (1000 * 60 * 60 * 24)
  );

  return `${employeeName} has ${parts.join(" and ")}. Most recent activity was ${daysAgo} day${daysAgo !== 1 ? "s" : ""} ago on "${mostRecent.document_title}".`;
}

export class LocalExpertRanker {
  async rankExperts(evidence, topic) {
    // Group evidence by employee
    const byEmployee = new Map();

    for (const row of evidence) {
      if (!byEmployee.has(row.employee_id)) {
        byEmployee.set(row.employee_id, {
          employee_id: row.employee_id,
          employee_name: row.employee_name,
          employee_title: row.employee_title,
          team_name: row.team_name,
          score: 0,
          citations: [],
        });
      }
      const entry = byEmployee.get(row.employee_id);

      const typeW = TYPE_WEIGHT[row.contribution_type] || 1;
      const recW = recencyScore(row.contributed_at);
      entry.score += typeW * recW;

      // Avoid duplicate citations for the same document (can appear if doc has multiple matching topics)
      const alreadyCited = entry.citations.some((c) => c.document_id === row.document_id);
      if (!alreadyCited) {
        entry.citations.push({
          document_id: row.document_id,
          document_title: row.document_title,
          document_url: row.document_url,
          contribution_type: row.contribution_type,
          contributed_at: row.contributed_at,
          freshness: freshnessLabel(row.contributed_at),
        });
      }
    }

    const ranked = Array.from(byEmployee.values())
      .sort((a, b) => b.score - a.score)
      .map((entry) => ({
        id: entry.employee_id,
        name: entry.employee_name,
        title: entry.employee_title,
        team: entry.team_name,
        confidence: confidenceLabel(entry.score),
        score: Math.round(entry.score * 100) / 100,
        freshness: freshnessLabel(
          entry.citations.reduce((a, b) =>
            new Date(a.contributed_at) > new Date(b.contributed_at) ? a : b
          ).contributed_at
        ),
        why: buildWhyExplanation(entry.employee_name, entry.citations, topic),
        citations: entry.citations.sort(
          (a, b) => new Date(b.contributed_at) - new Date(a.contributed_at)
        ),
      }));

    return ranked;
  }
}
