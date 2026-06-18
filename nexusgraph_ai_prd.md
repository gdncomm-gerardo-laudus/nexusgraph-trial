# NexusGraph AI Product Plan and PRD

**Document Version:** 1.1.0  
**Last Updated:** 2026-06-11  
**Owner:** TBD  
**Target Audience:** Enterprise Engineering, Product, Security, HR, and Executive Leadership  
**Classification:** Internal Strategic Initiative  

---

## 1. Executive Summary

NexusGraph AI is an access-aware enterprise knowledge system that helps employees discover who knows what, where work is happening, how projects connect, and which knowledge areas carry operational risk.

Most internal knowledge systems fail because they depend on employees manually tagging, updating, and summarizing their work. NexusGraph AI reduces that burden by ingesting approved operational signals from existing systems, extracting entities and relationships, and combining graph traversal with semantic retrieval. The result is a governed "organizational knowledge graph" that can be queried through natural language and explored visually.

The product must be built around one principle from day one: answers are only useful if they are accurate, cited, and permission-safe. NexusGraph AI should not become an employee surveillance product or an opaque talent-scoring engine. It should be a trustworthy discovery and decision-support layer for work that employees are already authorized to access.

---

## 2. Problem and Opportunity

### 2.1 Problems to Solve

1. **Siloed knowledge:** Teams duplicate work because they cannot easily discover similar projects, reusable services, prior decisions, or internal experts.
2. **Knowledge concentration risk:** Critical context often lives with a small number of employees, creating "bus factor" risk when people move teams or leave.
3. **Slow onboarding:** New hires spend weeks learning who to ask, which repositories matter, what decisions shaped the system, and where reliable documentation lives.
4. **Static talent signals:** HR and leadership often rely on self-reported profiles that lag behind actual work and demonstrated expertise.
5. **Access control risk in AI retrieval:** Standard RAG systems can accidentally retrieve or summarize information that a user should not see.

### 2.2 Desired Business Outcomes

1. Reduce time to find internal experts and relevant prior work.
2. Reduce duplicated technical investment across teams.
3. Improve onboarding speed for new hires and internal transfers.
4. Surface knowledge concentration risks before they become incidents.
5. Provide enterprise AI answers with source traceability and enforceable access controls.

---

## 3. Product Principles

1. **Permission-first retrieval:** The system must apply access control before retrieval and again before response generation.
2. **Cited by default:** Factual answers must include source citations linked to the underlying authorized records.
3. **Human-readable confidence:** Inferred relationships must expose confidence, provenance, and last-updated metadata.
4. **Privacy-preserving design:** Avoid private messages, unnecessary personal data, and sensitive HR attributes unless explicitly approved by governance.
5. **Decision support, not automation of people decisions:** The system can recommend experts, risks, and related work, but final decisions remain with accountable humans.
6. **Freshness over perfect coverage:** A smaller set of reliable, recent integrations is better than broad ingestion with weak governance.

---

## 4. Goals and Non-Goals

### 4.1 Goals

1. Build a governed knowledge graph connecting employees, teams, projects, repositories, documents, decisions, technologies, and access groups.
2. Provide a conversational GraphRAG interface for access-safe organizational questions.
3. Provide visual exploration of graph neighborhoods, project relationships, and knowledge risk.
4. Generate proactive insights for redundancy detection, onboarding maps, and bus-factor analysis.
5. Establish measurable controls for citations, retrieval quality, access safety, auditability, and data freshness.

### 4.2 Non-Goals

1. Do not replace HRIS, IAM, ticketing, documentation, or source-control systems of record.
2. Do not ingest private direct messages during the MVP.
3. Do not create automated employee performance ratings.
4. Do not make compensation, promotion, hiring, or termination recommendations.
5. Do not grant or revoke production access automatically.
6. Do not launch broad enterprise ingestion before completing privacy, legal, and security review.

---

## 5. Primary Users and Workflows

### 5.1 User Groups

1. **Engineering leaders:** Find experts, identify duplicated efforts, understand dependency risk.
2. **Product leaders:** Discover related initiatives, historical decisions, domain owners, and active project overlap.
3. **Security and compliance teams:** Verify retrieval permissions, audit query activity, monitor sensitive-data handling.
4. **HR and talent teams:** Discover internal mobility opportunities and skills based on approved evidence.
5. **Employees and new hires:** Find collaborators, documentation, project context, and onboarding paths.
6. **System administrators:** Configure connectors, permissions, retention, source quality, and monitoring.

### 5.2 Core Workflows

1. Ask a natural-language question and receive an answer with citations.
2. Explore a person, project, repository, or technology as a local graph neighborhood.
3. Identify experts for a project using evidence-backed recommendations.
4. Generate an onboarding map for a new employee or internal transfer.
5. Review bus-factor risks and recommended knowledge-transfer actions.
6. Detect overlapping projects or reusable assets across teams.
7. Audit what sources contributed to a given answer.

---

## 6. MVP Scope

The MVP should prove that NexusGraph AI can answer useful organizational questions while preserving access boundaries and providing traceable evidence.

### 6.1 MVP User Boundary

1. Pilot audience: 150 to 500 users across 2 to 4 engineering and product groups.
2. Data scope: approved work systems only, with clear source-level allowlists.
3. Channels: public or explicitly approved team channels only.
4. Repositories: approved internal repositories only.
5. Documents: approved product, engineering, and architecture documents only.

### 6.2 MVP Data Sources

1. Identity provider: Okta, Microsoft Entra ID, or Google Workspace.
2. Source control: GitHub Enterprise or GitLab.
3. Work tracking: Jira or Linear.
4. Documentation: Confluence, SharePoint, Google Drive, or an internal docs platform.
5. Messaging: Slack or Microsoft Teams public or approved channels.

### 6.3 MVP Features

1. SSO login and identity-aware session handling.
2. Connector ingestion for the approved pilot sources.
3. Canonical graph schema for people, teams, projects, repos, docs, decisions, technologies, and access groups.
4. Entity and relationship extraction with provenance, timestamp, and confidence scoring.
5. Hybrid graph and vector retrieval.
6. Conversational answer interface with inline citations.
7. Pre-retrieval and post-retrieval authorization enforcement.
8. Admin view for connector status, ingestion freshness, and audit logs.
9. Basic 2D graph neighborhood explorer.
10. Initial insight reports for expert discovery, onboarding, redundancy detection, and bus-factor risk.

### 6.4 Post-MVP Candidates

1. 3D graph visualization for specialized exploration views.
2. Automated knowledge-transfer workflow creation.
3. Advanced team assembly optimization.
4. Deeper talent marketplace workflows.
5. Enterprise-wide rollout across all business units.
6. Fine-tuned extraction models for company-specific terminology.

---

## 7. Representative Use Cases

### 7.1 Expert and Team Assembly

**Example query:**  
"Find internal engineers who have shipped high-concurrency services, worked with the payments platform, and have recent evidence from code reviews or production incidents."

**Expected behavior:**

1. Search authorized graph and vector sources.
2. Return recommended people with cited evidence.
3. Show why each person matched.
4. Distinguish direct evidence from inferred expertise.
5. Exclude restricted records the requester cannot access.

**MVP acceptance criteria:**

1. At least 90 percent of returned recommendations include cited evidence.
2. Every recommendation includes confidence and source freshness.
3. No unauthorized source appears in citations or generated summaries.

### 7.2 Bus-Factor and Knowledge Risk Mapping

**Example query:**  
"Which services in the billing domain depend on only one or two active maintainers?"

**Expected behavior:**

1. Analyze ownership, commit history, review history, ticket activity, and documentation coverage.
2. Identify concentrated knowledge areas.
3. Provide suggested actions such as documentation updates, pairing sessions, or reviewer rotation.

**MVP acceptance criteria:**

1. Risk reports include contributing signals and last-updated metadata.
2. Risk scoring is explainable and configurable.
3. Users can dismiss or annotate false positives.

### 7.3 Contextual Onboarding

**Example query:**  
"Create a 30-day onboarding map for a backend engineer joining the search platform team."

**Expected behavior:**

1. Use role, team, assigned projects, and approved source data.
2. Recommend key people, repositories, documents, decisions, and active workstreams.
3. Prioritize recent and authoritative sources.

**MVP acceptance criteria:**

1. Onboarding maps include no more than 10 high-priority first-week items.
2. Each item includes source, owner, and relevance reason.
3. The map can be regenerated as assignments change.

### 7.4 Cross-Silo Redundancy Detection

**Example query:**  
"Are any teams building functionality similar to our new entitlement service?"

**Expected behavior:**

1. Compare project briefs, tickets, repo descriptions, architecture documents, and similar service names.
2. Identify overlapping initiatives.
3. Recommend a coordination path with accountable owners.

**MVP acceptance criteria:**

1. Detections include similarity explanation and citations.
2. The system flags likely overlap without claiming certainty.
3. Users can mark detections as duplicate, related, unrelated, or needs review.

---

## 8. System Architecture

### 8.1 High-Level Architecture

```text
Approved Enterprise Sources
  |-- Identity Provider
  |-- Jira / Linear
  |-- GitHub / GitLab
  |-- Slack / Teams
  |-- Docs Platform
        |
        v
Connector and Event Ingestion Layer
        |
        v
Normalization, Deduplication, and PII Minimization
        |
        v
Entity, Edge, and Evidence Extraction
        |
        v
Policy Tagging and Access Metadata
        |
        +------------------------+
        |                        |
        v                        v
Graph Store                Vector Store
Neo4j / Neptune            pgvector / Pinecone
        |                        |
        +-----------+------------+
                    |
                    v
Hybrid Retrieval and Policy Engine
                    |
                    v
LLM Response Layer with Citations
                    |
                    v
Chat, Graph Explorer, Insights, and Admin UI
```

### 8.2 Core Components

1. **Connector layer:** Pulls or receives approved source events and stores raw references with minimal necessary metadata.
2. **Normalization service:** Converts source-specific payloads into canonical records.
3. **Extraction pipeline:** Uses deterministic parsers and LLM extraction to create entities, edges, evidence chunks, and confidence scores.
4. **Policy engine:** Applies identity, source, ACL, retention, and sensitivity rules before retrieval.
5. **Graph store:** Supports exact relationship traversal and structural analysis.
6. **Vector store:** Supports semantic matching over authorized evidence chunks.
7. **GraphRAG orchestrator:** Combines graph traversal, vector search, reranking, citation assembly, and response generation.
8. **Audit ledger:** Records query metadata, retrieval context IDs, policy decisions, and generated answer references.
9. **User interfaces:** Provide chat, graph exploration, insights, and administration.

---

## 9. Data Model

### 9.1 Node Types

1. `Employee`: identity metadata, team, role, location, active status, clearance tier.
2. `Team`: department, manager, business unit, operating scope.
3. `Project`: scope summary, lifecycle status, timeline, owners, delivery metrics.
4. `Repository`: service name, language, owners, criticality, deployment context.
5. `Document`: title, system of record, owner, source URL, classification.
6. `Decision`: architecture or product decision, date, source, impacted systems.
7. `Technology`: language, framework, platform, domain capability.
8. `ClientOrAccount`: customer or internal account context where approved.
9. `AccessGroup`: IAM group, document group, repository team, or workspace permission.
10. `EvidenceChunk`: source snippet metadata, embedding reference, ACL tags, sensitivity labels.

### 9.2 Edge Types

1. `REPORTS_TO`: employee to employee, sourced from identity provider.
2. `MEMBER_OF`: employee to team or access group.
3. `CONTRIBUTED_TO`: employee to project, repo, document, or decision.
4. `MAINTAINS`: employee or team to repository or service.
5. `USES_TECHNOLOGY`: project or repository to technology.
6. `DOCUMENTS`: document to project, repository, service, or decision.
7. `COLLABORATED_WITH`: employee to employee, inferred from approved activity.
8. `RELATED_TO`: project to project or document to document, inferred from semantic similarity.
9. `HAS_AUTHORIZATION`: employee or group to protected source scope.
10. `MENTIONS`: evidence chunk to entity.

### 9.3 Required Metadata

Every inferred node and edge must include:

1. Source system.
2. Source record ID or URL.
3. Created and last-observed timestamp.
4. Extraction method.
5. Confidence score.
6. ACL and sensitivity labels.
7. Retention policy.
8. Last validation status.

---

## 10. Functional Requirements

### 10.1 Ingestion and Extraction

1. The system must support scheduled and event-driven ingestion from approved sources.
2. The system must normalize source records into a canonical schema.
3. The system must deduplicate entities across systems.
4. The system must detect and mask sensitive personal or regulated data before embedding when policy requires it.
5. The system must maintain source provenance for every graph edge and vector chunk.
6. The system must support reprocessing when extraction logic changes.
7. The system must expose connector health, ingestion lag, and error rates.

### 10.2 Conversational GraphRAG

1. The chat interface must support natural-language organizational queries.
2. Each query must run through authorization checks before retrieval.
3. Retrieval must combine graph traversal and vector search where relevant.
4. Responses must include citations for factual claims.
5. The system must show uncertainty when evidence is weak, stale, conflicting, or unavailable.
6. The system must provide "why this result" explanations for people, project, and redundancy recommendations.
7. The system must refuse or narrow answers when the user lacks permission.

### 10.3 Graph Explorer

1. Users must be able to open a person, team, project, repository, technology, or document as a local graph neighborhood.
2. Users must be able to filter by relationship type, source system, freshness, confidence, and sensitivity.
3. Users must be able to expand or collapse neighborhoods to avoid unreadable "hairball" views.
4. The MVP should prioritize a performant 2D graph; 3D visualization is optional after the MVP proves value.
5. Selecting a node must show a detail panel with summary, citations, source metadata, and related actions.

### 10.4 Insight Modules

1. **Expert discovery:** Recommend people based on evidence-backed expertise and recency.
2. **Knowledge risk:** Identify services, projects, or domains with concentrated ownership.
3. **Onboarding map:** Create role- and team-specific context maps for new hires or transfers.
4. **Redundancy detection:** Identify likely overlapping projects or duplicate technical investments.
5. **Source quality:** Flag stale documents, orphaned repositories, and uncited claims.

### 10.5 Administration

1. Admins must configure source allowlists, retention rules, and sensitivity policies.
2. Admins must view connector health and ingestion status.
3. Admins must audit query activity and retrieval decisions.
4. Admins must disable sources or purge records when required.
5. Admins must review extraction quality and manage false-positive feedback.

---

## 11. Security, Privacy, and Compliance

### 11.1 Access Control

1. Use SSO and short-lived authenticated sessions.
2. Resolve user identity and group membership at query time or from a tightly synchronized authorization cache.
3. Apply pre-retrieval ACL filtering to both graph and vector queries.
4. Apply post-retrieval policy checks before prompt assembly.
5. Never include unauthorized chunks, summaries, or metadata in the LLM context.
6. Maintain automated tests that attempt cross-permission retrieval and verify denial.

### 11.2 Data Protection

1. Encrypt data in transit and at rest.
2. Store secrets in a managed secrets manager.
3. Minimize raw content retention where source systems remain the system of record.
4. Avoid embedding sensitive fields unless explicitly approved.
5. Maintain retention and deletion workflows aligned with source systems.
6. Support employee data deletion or anonymization where legally required.

### 11.3 Auditability

1. Log who asked each query, when, and under which authorization context.
2. Log source IDs used for retrieval and generation.
3. Log policy allow, deny, and redaction decisions.
4. Provide exportable audit reports for security review.
5. Preserve immutable audit logs according to compliance policy.

### 11.4 Privacy Governance

Before production launch, complete:

1. Legal review.
2. Security architecture review.
3. Data protection impact assessment.
4. HR and works council review where applicable.
5. Employee communication plan.
6. Approved data source and retention matrix.

---

## 12. Non-Functional Requirements

### 12.1 Performance Targets

1. Pure graph lookup: P95 under 1 second for common local-neighborhood queries.
2. Hybrid GraphRAG answer: P50 under 5 seconds and P95 under 12 seconds during MVP.
3. Citation rendering: P95 under 500 ms after answer generation.
4. Graph UI: smooth interaction for 5,000 visible nodes in MVP; 20,000-node exploration requires clustering, sampling, or server-side layout.
5. Identity updates: reflected within 5 minutes of source change.
6. Operational source updates: reflected within 60 minutes during MVP.

### 12.2 Reliability

1. MVP service availability target: 99.5 percent during pilot.
2. Production service availability target: 99.9 percent.
3. Connector failures must degrade gracefully and show source freshness warnings.
4. The system must support reindexing without full service downtime.

### 12.3 Quality Targets

1. At least 90 percent citation coverage for factual answer claims in MVP evaluation sets.
2. Zero known unauthorized retrieval exposures in pre-launch permission tests.
3. Less than 5 percent high-confidence false-positive expert recommendations in pilot review.
4. At least 80 percent of pilot users rate answers as useful in weekly feedback.
5. Retrieval evaluation set maintained for each major source category.

---

## 13. Recommended Technical Approach

### 13.1 Candidate Stack

1. **Frontend:** React or Next.js with a component library approved by the enterprise design system.
2. **Graph visualization:** Cytoscape.js or Sigma.js for MVP 2D graph exploration; `3d-force-graph` can be evaluated later for specialized 3D views.
3. **Graph database:** Neo4j Enterprise or AWS Neptune.
4. **Vector database:** pgvector on managed PostgreSQL or Pinecone, depending on governance and scale requirements.
5. **Search and reranking:** Hybrid graph traversal, vector similarity, metadata filtering, and reranking.
6. **LLM orchestration:** A thin internal orchestration layer using LlamaIndex, LangChain, or direct provider SDKs where appropriate.
7. **LLM provider:** Azure OpenAI, AWS Bedrock, or another enterprise-approved provider with contractual data protection.
8. **Eventing:** Managed queue or stream such as Kafka, SNS/SQS, Pub/Sub, or equivalent enterprise platform.
9. **Observability:** Centralized logs, metrics, traces, and model-evaluation dashboards.

### 13.2 Build Principles

1. Start with deterministic extraction and source metadata wherever possible.
2. Use LLM extraction for relationship discovery, summaries, and semantic interpretation.
3. Keep raw source systems as the source of truth.
4. Store evidence references, not unsupported conclusions.
5. Treat graph edges as living hypotheses when inferred from activity.
6. Separate authorization metadata from generated summaries.

---

## 14. Delivery Roadmap

### Phase 0: Governance and Design Readiness (2 to 4 weeks)

**Objectives:**

1. Confirm pilot sponsors and success metrics.
2. Approve data sources, retention rules, and privacy boundaries.
3. Define MVP schema and source allowlists.
4. Choose initial stack and deployment environment.

**Exit criteria:**

1. Signed security, legal, HR, and product pilot approval.
2. Approved data source matrix.
3. Architecture decision record for graph store, vector store, and LLM provider.
4. Evaluation plan and permission test plan.

### Phase 1: Data Foundation (6 to 8 weeks)

**Objectives:**

1. Implement SSO and identity synchronization.
2. Build connectors for 2 to 3 priority sources.
3. Create canonical schema and ingestion pipeline.
4. Store graph nodes, edges, vector chunks, and provenance.
5. Implement initial masking and sensitivity labeling.

**Exit criteria:**

1. Pilot data ingests successfully with freshness metrics.
2. Every stored record has provenance and ACL metadata.
3. Initial graph can be queried by internal service APIs.

### Phase 2: GraphRAG MVP (8 to 10 weeks)

**Objectives:**

1. Implement hybrid graph and vector retrieval.
2. Enforce pre-retrieval and post-retrieval access checks.
3. Build chat interface with citations.
4. Add audit logging for queries and retrieval decisions.
5. Create evaluation sets for core use cases.

**Exit criteria:**

1. Chat can answer approved pilot queries with citations.
2. Permission tests show no unauthorized retrieval.
3. Pilot users can provide feedback on answer quality.
4. Admins can inspect audit logs and source freshness.

### Phase 3: Insight and Exploration Layer (6 to 8 weeks)

**Objectives:**

1. Build 2D graph neighborhood explorer.
2. Add expert discovery, onboarding, knowledge-risk, and redundancy insight views.
3. Add feedback workflows for false positives and stale information.
4. Improve extraction quality from pilot feedback.

**Exit criteria:**

1. Pilot users can complete the four representative workflows.
2. Insight modules include citations and confidence explanations.
3. Feedback loop updates extraction or ranking behavior.

### Phase 4: Enterprise Hardening (8 to 12 weeks)

**Objectives:**

1. Expand connectors and source coverage.
2. Add production reliability, monitoring, and incident response.
3. Complete security testing, red-team exercises, and compliance evidence collection.
4. Prepare rollout and change-management materials.

**Exit criteria:**

1. Production readiness review passed.
2. Observability and incident playbooks approved.
3. Enterprise rollout plan approved.
4. Compliance evidence package ready for audit.

---

## 15. Measurement Plan

### 15.1 Product Metrics

1. Median time to find an expert or relevant prior project.
2. Number of duplicate or overlapping initiatives identified.
3. New-hire time to first useful project contribution.
4. Percentage of answers rated useful by pilot users.
5. Number of stale or orphaned knowledge assets flagged and resolved.

### 15.2 Retrieval and AI Metrics

1. Citation coverage.
2. Retrieval precision and recall on evaluation sets.
3. Unsupported-claim rate.
4. Stale-source usage rate.
5. Refusal accuracy for unauthorized or underspecified requests.

### 15.3 Security Metrics

1. Unauthorized retrieval incidents.
2. Permission test pass rate.
3. Sensitive-data masking success rate.
4. Audit log completeness.
5. Connector permission drift detection time.

---

## 16. Key Risks and Mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Employee trust concerns | Low adoption or legal issues | Clear non-goals, source transparency, governance approval, and employee communication |
| Unauthorized data exposure | Severe security incident | Pre-retrieval ACL filtering, post-retrieval checks, red-team tests, and immutable audit logs |
| Overconfident inferred relationships | Misleading recommendations | Confidence labels, provenance, human feedback, and conservative wording |
| Stale source data | Incorrect answers | Freshness metadata, source health warnings, and scheduled revalidation |
| Visualization scalability | Unusable graph UI | Local neighborhoods, clustering, filtering, and server-side layout |
| LLM cost growth | Budget overrun | Query caching, summarization tiers, smaller models for extraction, and usage budgets |
| Vendor lock-in | Reduced flexibility | Abstraction around graph, vector, and LLM providers; exportable data model |
| Weak source quality | Poor answer quality | Source quality scoring and clear indication of missing or weak evidence |

---

## 17. Open Decisions

1. Which business unit will sponsor the pilot?
2. Which identity provider and initial work systems are in scope?
3. Which data classes are explicitly excluded from ingestion?
4. Which LLM provider satisfies enterprise data-protection requirements?
5. Should the MVP use Neo4j, Neptune, or another approved graph store?
6. Should vector search start in pgvector or a managed vector platform?
7. What retention period applies to extracted evidence and embeddings?
8. Who owns false-positive review and source-quality governance?
9. What employee communication and consent model is required by region?
10. What threshold determines success for enterprise rollout?

---

## 18. Launch Readiness Checklist

1. Data source allowlist approved.
2. Privacy and legal reviews complete.
3. Security architecture review complete.
4. Access-control tests passing.
5. Retrieval and citation evaluation baselines established.
6. Audit logging verified.
7. Admin runbooks complete.
8. Pilot user training and communication complete.
9. Support and incident escalation process ready.
10. Rollback and data purge procedures tested.

---

## 19. Summary Recommendation

NexusGraph AI is worth pursuing as a governed enterprise knowledge-discovery product, but the first release should focus on a narrow, trust-building MVP rather than an enterprise-wide "AI brain" launch.

The strongest path is to prove four capabilities in a controlled pilot:

1. Access-safe GraphRAG answers with citations.
2. Evidence-backed expert discovery.
3. Practical onboarding maps.
4. Explainable knowledge-risk and redundancy insights.

If the pilot demonstrates useful answers, strong citation coverage, and zero unauthorized retrieval exposures, the product can then expand into broader graph visualization, advanced team assembly, and enterprise-wide knowledge-risk management.
