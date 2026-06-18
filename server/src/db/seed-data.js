// Seed data extracted so it can be called by both seed.js (pg) and pglite-setup.js (pglite)

const TOPICS = [
  { id: "t-payments", name: "payments" },
  { id: "t-search", name: "search" },
  { id: "t-auth", name: "authentication" },
  { id: "t-infra", name: "infrastructure" },
  { id: "t-data", name: "data-engineering" },
  { id: "t-mobile", name: "mobile" },
  { id: "t-ml", name: "machine-learning" },
  { id: "t-security", name: "security" },
];

const TEAMS = [
  { id: "team-payments", name: "Payments Platform", business_unit: "Engineering" },
  { id: "team-search", name: "Search & Discovery", business_unit: "Engineering" },
  { id: "team-platform", name: "Platform Engineering", business_unit: "Engineering" },
  { id: "team-data", name: "Data Engineering", business_unit: "Analytics" },
  { id: "team-mobile", name: "Mobile Experience", business_unit: "Product" },
];

const EMPLOYEES = [
  { id: "emp-alice", name: "Alice Santoso", title: "Senior Engineer", team_id: "team-payments", manager_id: null, scopes: ["public", "eng", "payments"] },
  { id: "emp-charlie", name: "Charlie Wijaya", title: "Engineer", team_id: "team-payments", manager_id: "emp-alice", scopes: ["public", "eng", "payments"] },
  { id: "emp-diana", name: "Diana Putri", title: "Tech Lead", team_id: "team-payments", manager_id: "emp-alice", scopes: ["public", "eng", "payments"] },
  { id: "emp-evan", name: "Evan Kurniawan", title: "Senior Engineer", team_id: "team-search", manager_id: null, scopes: ["public", "eng", "search"] },
  { id: "emp-fiona", name: "Fiona Rahayu", title: "Engineer", team_id: "team-search", manager_id: "emp-evan", scopes: ["public", "eng", "search"] },
  { id: "emp-george", name: "George Halim", title: "Staff Engineer", team_id: "team-search", manager_id: "emp-evan", scopes: ["public", "eng", "search"] },
  { id: "emp-hana", name: "Hana Susanto", title: "Platform Engineer", team_id: "team-platform", manager_id: null, scopes: ["public", "eng", "infra"] },
  { id: "emp-ivan", name: "Ivan Setiawan", title: "SRE", team_id: "team-platform", manager_id: "emp-hana", scopes: ["public", "eng", "infra"] },
  { id: "emp-julia", name: "Julia Lim", title: "Security Engineer", team_id: "team-platform", manager_id: "emp-hana", scopes: ["public", "eng", "security"] },
  { id: "emp-kevin", name: "Kevin Tanaka", title: "Data Engineer", team_id: "team-data", manager_id: null, scopes: ["public", "data"] },
  { id: "emp-lisa", name: "Lisa Gunawan", title: "ML Engineer", team_id: "team-data", manager_id: "emp-kevin", scopes: ["public", "data"] },
  { id: "emp-mario", name: "Mario Saputra", title: "Data Analyst", team_id: "team-data", manager_id: "emp-kevin", scopes: ["public", "data"] },
  { id: "emp-bob", name: "Bob Hendra", title: "Mobile Engineer", team_id: "team-mobile", manager_id: null, scopes: ["public", "mobile"] },
  { id: "emp-nina", name: "Nina Pratiwi", title: "Mobile Engineer", team_id: "team-mobile", manager_id: "emp-bob", scopes: ["public", "mobile"] },
  { id: "emp-oscar", name: "Oscar Budiman", title: "iOS Engineer", team_id: "team-mobile", manager_id: "emp-bob", scopes: ["public", "mobile"] },
  { id: "emp-petra", name: "Petra Wulandari", title: "Engineering Manager", team_id: "team-payments", manager_id: null, scopes: ["public", "eng", "payments", "search"] },
  { id: "emp-quinn", name: "Quinn Sudirman", title: "Backend Engineer", team_id: "team-search", manager_id: "emp-george", scopes: ["public", "eng", "search", "infra"] },
];

const DOCS = [
  { id: "doc-001", title: "Engineering Onboarding Guide", owner_id: "emp-hana", scope: "public", topics: ["t-infra"] },
  { id: "doc-002", title: "Architecture Overview 2024", owner_id: "emp-hana", scope: "public", topics: ["t-infra", "t-auth"] },
  { id: "doc-003", title: "Mobile App Architecture", owner_id: "emp-bob", scope: "public", topics: ["t-mobile"] },
  { id: "doc-004", title: "Payments Integration Guide", owner_id: "emp-alice", scope: "eng", topics: ["t-payments", "t-auth"] },
  { id: "doc-005", title: "Payments Incident Runbook", owner_id: "emp-diana", scope: "eng", topics: ["t-payments", "t-infra"] },
  { id: "doc-006", title: "Search Ranking Algorithm", owner_id: "emp-george", scope: "eng", topics: ["t-search", "t-ml"] },
  { id: "doc-007", title: "Search Indexing Pipeline", owner_id: "emp-evan", scope: "eng", topics: ["t-search", "t-data"] },
  { id: "doc-008", title: "Infrastructure Playbook", owner_id: "emp-hana", scope: "eng", topics: ["t-infra"] },
  { id: "doc-009", title: "Authentication Service Design", owner_id: "emp-julia", scope: "eng", topics: ["t-auth", "t-security"] },
  { id: "doc-010", title: "Payment Gateway Integration (Confidential)", owner_id: "emp-alice", scope: "payments", topics: ["t-payments", "t-security"] },
  { id: "doc-011", title: "PCI-DSS Compliance Checklist", owner_id: "emp-diana", scope: "payments", topics: ["t-payments", "t-security"] },
  { id: "doc-012", title: "Data Pipeline Architecture", owner_id: "emp-kevin", scope: "data", topics: ["t-data", "t-infra"] },
  { id: "doc-013", title: "ML Model Training Guide", owner_id: "emp-lisa", scope: "data", topics: ["t-ml", "t-data"] },
  { id: "doc-014", title: "Mobile Push Notification Service", owner_id: "emp-nina", scope: "mobile", topics: ["t-mobile", "t-infra"] },
  { id: "doc-015", title: "iOS Release Process", owner_id: "emp-oscar", scope: "mobile", topics: ["t-mobile"] },
];

function daysAgo(n) {
  return new Date(Date.now() - n * 24 * 60 * 60 * 1000).toISOString();
}

const CONTRIBUTIONS = [
  { id: "con-001", emp: "emp-alice", doc: "doc-004", type: "author", at: daysAgo(10) },
  { id: "con-002", emp: "emp-alice", doc: "doc-005", type: "reviewer", at: daysAgo(20) },
  { id: "con-003", emp: "emp-alice", doc: "doc-010", type: "author", at: daysAgo(5) },
  { id: "con-004", emp: "emp-alice", doc: "doc-011", type: "editor", at: daysAgo(15) },
  { id: "con-005", emp: "emp-diana", doc: "doc-005", type: "author", at: daysAgo(20) },
  { id: "con-006", emp: "emp-diana", doc: "doc-011", type: "author", at: daysAgo(8) },
  { id: "con-007", emp: "emp-charlie", doc: "doc-004", type: "reviewer", at: daysAgo(30) },
  { id: "con-008", emp: "emp-george", doc: "doc-006", type: "author", at: daysAgo(7) },
  { id: "con-009", emp: "emp-george", doc: "doc-007", type: "reviewer", at: daysAgo(14) },
  { id: "con-010", emp: "emp-evan", doc: "doc-007", type: "author", at: daysAgo(14) },
  { id: "con-011", emp: "emp-evan", doc: "doc-006", type: "reviewer", at: daysAgo(21) },
  { id: "con-012", emp: "emp-fiona", doc: "doc-007", type: "editor", at: daysAgo(45) },
  { id: "con-013", emp: "emp-hana", doc: "doc-002", type: "author", at: daysAgo(90) },
  { id: "con-014", emp: "emp-hana", doc: "doc-008", type: "author", at: daysAgo(12) },
  { id: "con-015", emp: "emp-hana", doc: "doc-012", type: "reviewer", at: daysAgo(60) },
  { id: "con-016", emp: "emp-ivan", doc: "doc-008", type: "editor", at: daysAgo(18) },
  { id: "con-017", emp: "emp-julia", doc: "doc-009", type: "author", at: daysAgo(6) },
  { id: "con-018", emp: "emp-quinn", doc: "doc-006", type: "commenter", at: daysAgo(5) },
  { id: "con-019", emp: "emp-quinn", doc: "doc-007", type: "editor", at: daysAgo(9) },
  { id: "con-020", emp: "emp-quinn", doc: "doc-008", type: "commenter", at: daysAgo(3) },
  { id: "con-021", emp: "emp-kevin", doc: "doc-012", type: "author", at: daysAgo(25) },
  { id: "con-022", emp: "emp-lisa", doc: "doc-013", type: "author", at: daysAgo(30) },
  { id: "con-023", emp: "emp-lisa", doc: "doc-006", type: "commenter", at: daysAgo(10) },
  { id: "con-024", emp: "emp-bob", doc: "doc-003", type: "author", at: daysAgo(40) },
  { id: "con-025", emp: "emp-bob", doc: "doc-014", type: "reviewer", at: daysAgo(20) },
  { id: "con-026", emp: "emp-nina", doc: "doc-014", type: "author", at: daysAgo(15) },
  { id: "con-027", emp: "emp-oscar", doc: "doc-015", type: "author", at: daysAgo(10) },
  { id: "con-028", emp: "emp-oscar", doc: "doc-003", type: "reviewer", at: daysAgo(50) },
  { id: "con-029", emp: "emp-petra", doc: "doc-004", type: "reviewer", at: daysAgo(60) },
  { id: "con-030", emp: "emp-petra", doc: "doc-006", type: "reviewer", at: daysAgo(60) },
];

// A sample knowledge-base project so the Projects page isn't empty on first load.
// Starts with no documents — the user ingests content into it.
export const SAMPLE_PROJECT = {
  id: "proj-sample",
  name: "Payments Knowledge Base",
  description: "Sample project — upload or paste docs, then ask questions over them.",
  owner_id: "emp-alice",
  visibility_scope: "eng",
};

// Idempotent insert of the sample project; safe to call on every boot.
export async function ensureSampleProject(queryFn) {
  await queryFn(
    `INSERT INTO projects (id, name, description, owner_id, visibility_scope)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (id) DO NOTHING`,
    [
      SAMPLE_PROJECT.id,
      SAMPLE_PROJECT.name,
      SAMPLE_PROJECT.description,
      SAMPLE_PROJECT.owner_id,
      SAMPLE_PROJECT.visibility_scope,
    ]
  );
}

export async function runSeed(queryFn) {
  await queryFn("DELETE FROM document_chunks");
  await queryFn("DELETE FROM contributions");
  await queryFn("DELETE FROM document_topics");
  await queryFn("DELETE FROM documents");
  await queryFn("DELETE FROM projects");
  await queryFn("DELETE FROM access_scopes");
  await queryFn("DELETE FROM employees");
  await queryFn("DELETE FROM teams");
  await queryFn("DELETE FROM topics");

  for (const t of TOPICS) {
    await queryFn("INSERT INTO topics (id, name) VALUES ($1, $2)", [t.id, t.name]);
  }
  for (const t of TEAMS) {
    await queryFn("INSERT INTO teams (id, name, business_unit) VALUES ($1, $2, $3)", [t.id, t.name, t.business_unit]);
  }
  for (const e of EMPLOYEES) {
    await queryFn(
      "INSERT INTO employees (id, name, title, team_id, manager_id) VALUES ($1, $2, $3, $4, $5)",
      [e.id, e.name, e.title, e.team_id, null]
    );
  }
  for (const e of EMPLOYEES) {
    if (e.manager_id) {
      await queryFn("UPDATE employees SET manager_id = $1 WHERE id = $2", [e.manager_id, e.id]);
    }
  }
  for (const e of EMPLOYEES) {
    for (const scope of e.scopes) {
      await queryFn("INSERT INTO access_scopes (employee_id, scope) VALUES ($1, $2)", [e.id, scope]);
    }
  }
  for (const d of DOCS) {
    await queryFn(
      "INSERT INTO documents (id, title, owner_id, visibility_scope, source_url) VALUES ($1, $2, $3, $4, $5)",
      [d.id, d.title, d.owner_id, d.scope, `https://sharepoint.example.com/docs/${d.id}`]
    );
    for (const tid of d.topics) {
      await queryFn("INSERT INTO document_topics (document_id, topic_id) VALUES ($1, $2)", [d.id, tid]);
    }
  }
  for (const c of CONTRIBUTIONS) {
    await queryFn(
      "INSERT INTO contributions (id, employee_id, document_id, type, created_at) VALUES ($1, $2, $3, $4, $5)",
      [c.id, c.emp, c.doc, c.type, c.at]
    );
  }
  await ensureSampleProject(queryFn);
}
