# LeadFlow CRM MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a deployable Korean-language CRM MVP that preserves the full lead lifecycle and produces auditable advertising, employee, and open-pool statistics.

**Architecture:** Use one Next.js application with server-rendered React pages, server actions/route handlers, and PostgreSQL through Prisma. Business rules live in focused domain modules; current lead state is cached on the lead row while immutable assignment, consultation, open-pool, contract, and audit events remain the statistical source of truth.

**Tech Stack:** Next.js 15, React 19, TypeScript 5, Tailwind CSS 4, PostgreSQL 16, Prisma, Auth.js credentials sessions, Zod, Recharts, Vitest, Testing Library, Playwright, Docker Compose

**Spec:** `docs/superpowers/specs/2026-09-04-leadflow-crm-mvp-design.md`

## Global Constraints

- UI copy and seeded business data are Korean; code identifiers are English.
- Initial roles are exactly `ADMIN` and `SALES_REP`.
- Store timestamps in UTC and render them in `Asia/Seoul`.
- Currency is integer KRW; never use floating-point currency arithmetic.
- Historical business events are append-only; corrections create new events.
- Advertising attribution uses first-touch source, new-lead employee attribution uses first assignee, open-pool attribution uses the relevant pick round, and contract credit uses contract owner.
- A cancelled contract remains in history but is excluded from completed-contract KPIs, revenue, and contribution profit.
- Desktop supports every feature; mobile prioritizes KPI summaries, assigned leads, today’s calls, open-pool pick, and quick consultation entry.
- APIs enforce authorization independently of hidden UI controls.
- No direct advertising, SMS/Kakao, CTI, recording, or offline-conversion vendor integration is included.
- No 3D chart, gauge chart, or dual Y-axis chart is allowed.

---

## File Map

- `src/app/`: routes, layouts, route handlers, and page composition only.
- `src/components/`: reusable shell, form, table, timeline, KPI, chart, and feedback components.
- `src/features/auth/`: authentication and role guards.
- `src/features/leads/`: lead queries, mutations, import, ingestion, assignment, and detail views.
- `src/features/consultations/`: append-only consultation events and today queue.
- `src/features/open-pool/`: eligibility, transition, atomic pick, and round history.
- `src/features/contracts/`: contract and delivery lifecycle.
- `src/features/analytics/`: metric definitions, queries, charts, drilldowns, and CSV export.
- `src/features/admin/`: users, media, policies, spend, audit, imports, and webhook operations.
- `src/lib/`: database, validation, cryptography, dates, logging, errors, and shared primitives.
- `prisma/`: schema, migrations, and deterministic seed data.
- `tests/`: Vitest integration fixtures and Playwright end-to-end scenarios.

## Milestone 1 — Foundation and Data Integrity

### Task 1: Project shell, quality gates, and responsive design foundation

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`
- Create: `src/app/layout.tsx`, `src/app/globals.css`, `src/app/page.tsx`
- Create: `src/components/shell/app-shell.tsx`, `src/components/shell/sidebar.tsx`, `src/components/shell/mobile-nav.tsx`
- Create: `src/lib/env.ts`, `vitest.config.ts`, `playwright.config.ts`, `tests/unit/env.test.ts`

**Interfaces:**
- Produces: `env` validated by Zod; `AppShell({ user, children })`; responsive color, spacing, typography, status, and chart tokens.

- [ ] **Step 1: Create the failing environment contract test**

```ts
import { describe, expect, it } from "vitest";
import { parseEnv } from "@/lib/env";

describe("parseEnv", () => {
  it("rejects a missing database URL", () => {
    expect(() => parseEnv({ AUTH_SECRET: "x".repeat(32) })).toThrow("DATABASE_URL");
  });
});
```

- [ ] **Step 2: Scaffold dependencies and run `npm test -- tests/unit/env.test.ts`; expect failure because `parseEnv` does not exist**
- [ ] **Step 3: Implement strict environment validation and the responsive Korean application shell**
- [ ] **Step 4: Run `npm run lint`, `npm test`, and `npm run build`; all must pass**
- [ ] **Step 5: Commit `chore: scaffold CRM application shell`**

### Task 2: PostgreSQL schema and deterministic business fixtures

**Files:**
- Create: `prisma/schema.prisma`, `prisma/seed.ts`, `src/lib/db.ts`
- Create: `tests/integration/schema.test.ts`, `docker-compose.yml`, `.env.example`

**Interfaces:**
- Produces Prisma models `User`, `Lead`, `LeadContact`, `LeadVehicle`, `LeadSource`, `Assignment`, `ConsultationEvent`, `OpenPoolEvent`, `Contract`, `Delivery`, `AdSpend`, `AuditLog`, `SystemSetting`, `WebhookReceipt`, and `ImportJob`.
- Produces enums `Role`, `LeadStatus`, `AssignmentType`, `ConsultationType`, `OpenPoolEventType`, `ContractStatus`, and `DeliveryStatus`.

- [ ] **Step 1: Write a schema integration test that creates one lead with two assignments and asserts both historical assignments remain queryable**
- [ ] **Step 2: Run `npm test -- tests/integration/schema.test.ts`; expect failure because the Prisma client and tables do not exist**
- [ ] **Step 3: Define normalized models, append-only event relations, indexes for date/owner/source filters, unique webhook idempotency key, and optimistic `version` on `Lead`**
- [ ] **Step 4: Add deterministic seed data covering first assignment, two open-pool rounds, completed contract, cancelled contract, and no-ad-spend cases**
- [ ] **Step 5: Run migration, generate the client, seed, and run the schema test; expect pass**
- [ ] **Step 6: Commit `feat: add immutable lead lifecycle schema`**

### Task 3: Credentials authentication, sessions, and authorization

**Files:**
- Create: `src/auth.ts`, `src/app/login/page.tsx`, `src/app/api/auth/[...nextauth]/route.ts`
- Create: `src/features/auth/permissions.ts`, `src/features/auth/require-user.ts`
- Create: `src/middleware.ts`, `tests/unit/permissions.test.ts`, `tests/e2e/auth.spec.ts`

**Interfaces:**
- Produces: `requireUser(): Promise<SessionUser>`; `requireRole(role: Role): Promise<SessionUser>`; `canViewLead(user, lead): boolean`.

- [ ] **Step 1: Test that admins can view every lead, reps can view their current assignments, and reps cannot access another rep’s lead**
- [ ] **Step 2: Run the permission test; expect missing-module failure**
- [ ] **Step 3: Implement Auth.js credentials login, Argon2 password verification, protected routes, and server-side role guards**
- [ ] **Step 4: Add browser tests for successful login, invalid credentials, and direct URL access denial**
- [ ] **Step 5: Run unit and browser authentication tests; expect pass**
- [ ] **Step 6: Commit `feat: add role-based CRM authentication`**

### Task 4: Audit, encryption, and shared transaction primitives

**Files:**
- Create: `src/lib/crypto/contact-crypto.ts`, `src/lib/crypto/contact-hash.ts`
- Create: `src/lib/audit.ts`, `src/lib/errors.ts`, `src/lib/dates.ts`
- Create: `tests/unit/contact-crypto.test.ts`, `tests/integration/audit.test.ts`

**Interfaces:**
- Produces: `encryptContact(value): EncryptedValue`; `decryptContact(value): string`; `hashPhone(normalizedPhone): string`; `appendAudit(tx, input): Promise<void>`.

- [ ] **Step 1: Test encryption round-trip, stable phone hash, and audit append behavior**
- [ ] **Step 2: Run tests; expect missing implementations**
- [ ] **Step 3: Implement AES-256-GCM contact encryption with per-record nonce, HMAC-SHA256 search hash, typed domain errors, and Seoul display helpers**
- [ ] **Step 4: Ensure audit inputs store safe summaries rather than plaintext phone numbers**
- [ ] **Step 5: Run unit and integration tests; expect pass**
- [ ] **Step 6: Commit `feat: protect contacts and append audit records`**

## Milestone 2 — Lead Intake and Assignment

### Task 5: Manual lead creation and duplicate candidate handling

**Files:**
- Create: `src/features/leads/schemas.ts`, `src/features/leads/create-lead.ts`, `src/features/leads/duplicate-query.ts`
- Create: `src/app/(crm)/leads/new/page.tsx`, `src/components/leads/lead-form.tsx`
- Create: `tests/integration/create-lead.test.ts`

**Interfaces:**
- Consumes: contact cryptography, Prisma transaction, audit append.
- Produces: `createLead(input, actor): Promise<{ leadId: string; duplicateCandidates: string[] }>`.

- [ ] **Step 1: Test that a second lead with the same normalized phone is created separately and returns the first lead as a duplicate candidate**
- [ ] **Step 2: Run the test; expect failure because lead creation is absent**
- [ ] **Step 3: Implement Zod validation, `LF-YYYYMM-######` identifiers, encrypted contact persistence, source snapshot, vehicle details, and duplicate candidate response**
- [ ] **Step 4: Build the Korean manual-entry form with field errors, duplicate warning, keyboard navigation, and success redirect**
- [ ] **Step 5: Run integration tests, lint, and build; expect pass**
- [ ] **Step 6: Commit `feat: create leads without destructive deduplication`**

### Task 6: Fair daily automatic assignment and manual reassignment

**Files:**
- Create: `src/features/leads/assignment/select-assignee.ts`, `src/features/leads/assignment/assign-lead.ts`
- Create: `src/features/leads/assignment/reassign-lead.ts`, `src/components/leads/reassign-dialog.tsx`
- Create: `tests/unit/select-assignee.test.ts`, `tests/integration/assignment.test.ts`

**Interfaces:**
- Produces: `selectAssignee(candidates): UserId`; `assignLead(tx, leadId, actor): Promise<Assignment>`; `reassignLead(input, actor): Promise<Assignment>`.

- [ ] **Step 1: Test lowest daily count wins, oldest last-assignment breaks ties, inactive users are excluded, and no candidate returns an unassigned result**
- [ ] **Step 2: Run tests; expect missing functions**
- [ ] **Step 3: Implement selection as a pure function and transactionally persist assignment plus lead current owner**
- [ ] **Step 4: Implement mandatory-reason manual reassignment and audit logging**
- [ ] **Step 5: Run unit and integration tests including concurrent intake; expect one assignment per lead**
- [ ] **Step 6: Commit `feat: add fair automatic and manual assignment`**

### Task 7: CSV import and authenticated generic Webhook

**Files:**
- Create: `src/features/leads/import/parse-csv.ts`, `src/features/leads/import/run-import.ts`
- Create: `src/features/leads/webhook/ingest.ts`, `src/app/api/webhooks/leads/route.ts`
- Create: `src/app/(crm)/admin/imports/page.tsx`, `src/components/admin/csv-mapper.tsx`
- Create: `tests/unit/parse-csv.test.ts`, `tests/integration/webhook.test.ts`, `tests/fixtures/leads.csv`

**Interfaces:**
- Produces: `previewCsv(file, mapping): ImportPreview`; `runImport(jobId, actor): ImportResult`; `ingestWebhook(provider, externalId, payload): IngestResult`.

- [ ] **Step 1: Test required-column validation, malformed rows, formula-prefixed values, and duplicate external IDs**
- [ ] **Step 2: Run tests; expect missing import modules**
- [ ] **Step 3: Implement streaming CSV parsing, explicit field mapping, preview counts, per-row results, and safe exported cell escaping**
- [ ] **Step 4: Implement HMAC-authenticated Webhook with a provider/external-ID unique key and stored failure reason**
- [ ] **Step 5: Run tests twice with the same Webhook fixture; expect one lead and the same result on the second request**
- [ ] **Step 6: Commit `feat: ingest leads by CSV and idempotent webhook`**

## Milestone 3 — Daily Sales Workflow

### Task 8: Lead list, detail workspace, and consultation timeline

**Files:**
- Create: `src/app/(crm)/leads/page.tsx`, `src/app/(crm)/leads/[leadId]/page.tsx`
- Create: `src/features/leads/queries.ts`, `src/features/consultations/add-event.ts`, `src/features/consultations/today-query.ts`
- Create: `src/components/leads/lead-table.tsx`, `src/components/leads/lead-summary.tsx`, `src/components/leads/history-timeline.tsx`, `src/components/consultations/quick-entry.tsx`
- Create: `src/app/(crm)/today/page.tsx`, `tests/integration/consultations.test.ts`, `tests/e2e/lead-workflow.spec.ts`

**Interfaces:**
- Produces: `listVisibleLeads(filters, actor)`; `getLeadWorkspace(leadId, actor)`; `addConsultationEvent(input, actor)`; `getTodayQueue(actor, now)`.

- [ ] **Step 1: Test append-only consultation events, absent-call sequence, next-action queue inclusion, and unauthorized access**
- [ ] **Step 2: Run tests; expect missing query/mutation failures**
- [ ] **Step 3: Implement permission-scoped queries and append-only consultation mutations with optimistic lead version checks**
- [ ] **Step 4: Build searchable/filterable lead list and tabbed detail workspace with sticky summary and unified chronological timeline**
- [ ] **Step 5: Build mobile-first quick consultation entry and today queue**
- [ ] **Step 6: Run integration and end-to-end tests for registration through quote sent; expect pass**
- [ ] **Step 7: Commit `feat: add lead workspace and consultation workflow`**

### Task 9: Configurable open-pool transition and atomic pick

**Files:**
- Create: `src/features/open-pool/evaluate.ts`, `src/features/open-pool/transition.ts`, `src/features/open-pool/pick.ts`
- Create: `src/app/api/jobs/open-pool/route.ts`, `src/app/(crm)/open-pool/page.tsx`
- Create: `src/components/open-pool/open-lead-card.tsx`, `src/components/open-pool/pick-limit.tsx`
- Create: `tests/unit/open-eligibility.test.ts`, `tests/integration/open-pick.test.ts`, `tests/e2e/open-pool.spec.ts`

**Interfaces:**
- Produces: `evaluateOpenEligibility(lead, policy, now): OpenReason | null`; `transitionEligibleLeads(now): TransitionSummary`; `pickOpenLead(leadId, actor): PickResult`.

- [ ] **Step 1: Test default third-absence and 24-hour-no-contact rules, disabled rule behavior, and completed-contract exclusion**
- [ ] **Step 2: Test two simultaneous picks; specify exactly one success and one `ALREADY_PICKED` result**
- [ ] **Step 3: Run tests; expect missing modules**
- [ ] **Step 4: Implement warning state, scheduled transition endpoint protected by a job secret, round increment, and immutable events**
- [ ] **Step 5: Implement atomic pick with row lock/serializable transaction and per-user Seoul-day limit**
- [ ] **Step 6: Build responsive pool cards showing masked customer data, source, age, reason, round, and remaining daily quota**
- [ ] **Step 7: Run unit, integration, and browser tests; expect pass**
- [ ] **Step 8: Commit `feat: add configurable open pool and atomic picking`**

### Task 10: Contract, cancellation, and delivery lifecycle

**Files:**
- Create: `src/features/contracts/schemas.ts`, `src/features/contracts/save-contract.ts`, `src/features/contracts/save-delivery.ts`
- Create: `src/app/(crm)/contracts/page.tsx`, `src/components/contracts/contract-form.tsx`, `src/components/contracts/delivery-form.tsx`
- Create: `tests/integration/contracts.test.ts`, `tests/e2e/contract-delivery.spec.ts`

**Interfaces:**
- Produces: `saveContract(input, actor): Contract`; `cancelContract(input, actor): Contract`; `saveDelivery(input, actor): Delivery`.

- [ ] **Step 1: Test integer KRW storage, required owner/date for completion, required reason for cancellation, and prevention of open transition after completion**
- [ ] **Step 2: Run tests; expect missing implementations**
- [ ] **Step 3: Implement versioned contract lifecycle, contract-owner credit, cancellation event, and delivery dates**
- [ ] **Step 4: Build filterable contract/delivery table and lead-detail forms with formatted KRW fields**
- [ ] **Step 5: Run integration and browser tests for open-pool lead through delivery; expect pass**
- [ ] **Step 6: Commit `feat: track contracts cancellations and deliveries`**

## Milestone 4 — Auditable Analytics

### Task 11: Canonical metrics and analytics query layer

**Files:**
- Create: `src/features/analytics/types.ts`, `src/features/analytics/definitions.ts`
- Create: `src/features/analytics/funnel-query.ts`, `src/features/analytics/media-query.ts`, `src/features/analytics/employee-query.ts`, `src/features/analytics/open-pool-query.ts`
- Create: `src/features/analytics/drilldown-query.ts`, `tests/integration/analytics.test.ts`, `tests/fixtures/analytics-scenario.ts`

**Interfaces:**
- Produces: `getFunnel(filters)`, `getMediaPerformance(filters)`, `getEmployeePerformance(filters)`, `getOpenPoolPerformance(filters)`, and `getMetricDrilldown(metric, filters)` returning numerator IDs with aggregates.

- [ ] **Step 1: Create a fixed fixture with two sources, three reps, repeated calls, two open rounds, one completed contract, one cancelled contract, and missing spend**
- [ ] **Step 2: Assert first-touch media, first-assignee new lead, picked-round open lead, contract-owner credit, unique-lead numerators, cancellation exclusion, and `null` CPA without valid denominator/spend**
- [ ] **Step 3: Run tests; expect missing analytics functions**
- [ ] **Step 4: Implement canonical definitions and parameterized aggregate queries with Seoul date boundaries**
- [ ] **Step 5: Implement drilldown queries that return the exact lead IDs counted by every aggregate**
- [ ] **Step 6: Run analytics tests and inspect generated SQL query plans on seeded scale data; expect indexed scans on primary filters**
- [ ] **Step 7: Commit `feat: add auditable CRM metric calculations`**

### Task 12: Dashboard and high-legibility charts

**Files:**
- Create: `src/app/(crm)/dashboard/page.tsx`, `src/app/(crm)/analytics/page.tsx`
- Create: `src/components/analytics/filter-bar.tsx`, `src/components/analytics/kpi-card.tsx`, `src/components/analytics/funnel-chart.tsx`, `src/components/analytics/trend-chart.tsx`, `src/components/analytics/comparison-bars.tsx`, `src/components/analytics/performance-table.tsx`, `src/components/analytics/metric-help.tsx`
- Create: `src/app/(crm)/analytics/drilldown/page.tsx`, `tests/e2e/analytics.spec.ts`

**Interfaces:**
- Consumes canonical analytics queries only; chart components accept presentation-ready typed series and never recalculate business metrics.

- [ ] **Step 1: Write browser assertions for filter persistence, visible numerator/denominator help, `계산 불가` CPA, and chart-to-lead drilldown parity**
- [ ] **Step 2: Run the browser test; expect missing routes/components**
- [ ] **Step 3: Build KPI cards, labeled horizontal funnel, single-axis trend lines, comparison bars, accessible tables, and explicit empty states**
- [ ] **Step 4: Apply consistent colors for lead, contact, quote, contract, and delivery across every chart; include direct values and non-color status cues**
- [ ] **Step 5: On mobile replace dense charts with KPI cards and ranked tables while retaining filter and drilldown access**
- [ ] **Step 6: Run browser tests at desktop and mobile viewport sizes; expect aggregate and drilldown counts to match**
- [ ] **Step 7: Commit `feat: visualize auditable sales performance`**

## Milestone 5 — Administration, Operations, and Delivery

### Task 13: Administrative configuration and ad spend

**Files:**
- Create: `src/app/(crm)/admin/users/page.tsx`, `src/app/(crm)/admin/media/page.tsx`, `src/app/(crm)/admin/policies/page.tsx`, `src/app/(crm)/admin/spend/page.tsx`, `src/app/(crm)/admin/audit/page.tsx`
- Create: `src/features/admin/users.ts`, `src/features/admin/media.ts`, `src/features/admin/policies.ts`, `src/features/admin/ad-spend.ts`, `src/features/admin/audit-query.ts`
- Create: `tests/integration/admin.test.ts`, `tests/e2e/admin.spec.ts`

**Interfaces:**
- Produces validated admin mutations and permission-scoped audit queries; policy reads return an effective policy with default fallback values.

- [ ] **Step 1: Test admin-only access, prevention of deactivating the last active admin, validated open-policy ranges, pick limit, and spend upsert uniqueness**
- [ ] **Step 2: Run tests; expect missing modules**
- [ ] **Step 3: Implement user activation/work status, media taxonomy, configurable open rules, daily limits, monthly/campaign spend, and immutable audit viewing**
- [ ] **Step 4: Build clear settings forms with saved-state feedback and destructive-action confirmation**
- [ ] **Step 5: Run admin integration and browser tests including sales-rep access denial; expect pass**
- [ ] **Step 6: Commit `feat: add CRM administration controls`**

### Task 14: Operational readiness, backup, and deployment

**Files:**
- Create: `Dockerfile`, `compose.production.yml`, `.dockerignore`
- Create: `scripts/backup.sh`, `scripts/restore.sh`, `scripts/smoke.sh`
- Create: `docs/operations/deployment.md`, `docs/operations/backup-restore.md`, `docs/operations/csv-migration.md`, `docs/operations/integrations.md`
- Create: `src/app/api/health/route.ts`, `tests/integration/health.test.ts`

**Interfaces:**
- Produces `/api/health` readiness response without secrets; backup artifacts encrypted outside the application container; documented restore command and smoke check.

- [ ] **Step 1: Test health failure when DB is unavailable and success when a query completes**
- [ ] **Step 2: Run the test; expect missing endpoint**
- [ ] **Step 3: Add multi-stage production image, non-root runtime, health check, migration command, and explicit persistent DB volume configuration**
- [ ] **Step 4: Implement timestamped PostgreSQL backup and guarded restore scripts requiring an explicit target database**
- [ ] **Step 5: Document installation, secrets, HTTPS reverse proxy, scheduled open-pool job, daily backups, retention, restore rehearsal, CSV migration mapping, and external adapter contracts**
- [ ] **Step 6: Build containers, start an isolated stack, migrate, seed, run smoke tests, create a backup, restore into a disposable database, and rerun smoke tests**
- [ ] **Step 7: Commit `ops: add secure deployment and recovery workflow`**

### Task 15: Full acceptance test and release handoff

**Files:**
- Create: `tests/e2e/acceptance.spec.ts`, `docs/acceptance-checklist.md`
- Modify: `README.md`

**Interfaces:**
- Validates the complete product contract; introduces no new production interface.

- [ ] **Step 1: Write the acceptance scenario: Webhook intake → fair assignment → three absences → automatic open → second rep pick → quote → completed contract → delivery**
- [ ] **Step 2: Assert first source, first assignee, open-round owner, contract owner, KPI count, CPA, revenue, contribution profit, and each drilldown lead ID**
- [ ] **Step 3: Add separate checks for cancelled-contract exclusion, duplicate Webhook idempotency, CSV invalid-row reporting, and unauthorized rep access**
- [ ] **Step 4: Run `npm run lint`, `npm test`, `npm run build`, and `npm run test:e2e`; expect zero failures**
- [ ] **Step 5: Run `git diff --check` and scan generated UI at desktop and mobile widths for overflow, clipped labels, illegible chart values, and keyboard focus visibility**
- [ ] **Step 6: Complete the acceptance checklist with commands, results, test accounts, backup location, restore evidence, and known first-release exclusions**
- [ ] **Step 7: Commit `test: verify LeadFlow CRM MVP acceptance criteria`**

## Delivery Sequence

1. Milestone 1 establishes a secure, testable data foundation.
2. Milestone 2 makes real lead intake and fair assignment operational.
3. Milestone 3 completes the end-to-end sales workflow.
4. Milestone 4 proves the core business value with auditable analytics.
5. Milestone 5 makes the MVP administrable, deployable, recoverable, and acceptance-tested.

Each milestone must keep the application buildable and its own tests green. Do not begin dashboard presentation work before the canonical analytics fixture passes; do not declare operational readiness before a backup has been restored into a disposable database.
