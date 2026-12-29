# FinServ CoE — Enterprise AI Governance & Value Workbench

- **Live Interactive Workbench:** https://trjolley-del.github.io/lovable-finserv-governance-roi/
- **Native Lovable Build URL:** `[PASTE_PUBLISHED_LOVABLE_URL_HERE]` *(deployable directly via Lovable ZIP import or the companion prompt pack)*
- **Author:** Thomas Richard Jolley · Jersey City, NJ (NYC Metro) · [LinkedIn](https://www.linkedin.com/in/thomas-jolley-a23b3176/)

---

## Why I Built This

Regulated financial institutions (hedge funds, asset managers, private equity firms, and banks) have massive bottom-up demand for AI-generated internal software, but enterprise deals stall at two predictable gates:

1. **The CISO / AppSec Review** — *"How do we govern AI-generated apps, enforce tenant and Restricted-List isolation, block unapproved external APIs, require GitHub PR review before production, and export immutable audit logs to our SIEM?"*
2. **The CFO / Procurement Business Case** — *"Show me a defensible, risk-adjusted ROI model—not inflated time-saved fluff—separating hard cash savings from reclaimed engineering capacity with an explicit conservative realization haircut."*

This repository pairs a **live, full-featured React + TypeScript + Tailwind + Recharts workbench** with a **production-grade PostgreSQL / Supabase Row-Level Security (RLS) migration**, an **executable Vitest AppSec & RLS CI governance gate**, and a **CISO / CFO Reference Architecture Brief**.

---

## Interactive Workbench Modules (Live Demo)

1. **Buy-Side Research Portal (Prototype → Prod):**
   - SMID Enterprise Software coverage table with a live **Persona / Role Switcher** (`Buy-Side Analyst`, `Portfolio Manager`, `Compliance Officer`, `Enterprise CISO`).
   - Enforces Restricted-List (MNPI) filtering parity with Postgres RLS (`is_restricted = true` rows hidden from Analysts).
   - Interactive Mini DCF sensitivity drawer, SEC filing excerpt preview, Promote-to-Production governance gate, CISO Emergency Kill-Switch, and two **"Simulate Unapproved Action"** triggers that immediately fire a policy block banner and append real `DENIED` entries to the SIEM stream.
2. **CISO Security & Governance CoE:**
   - 4-stage Center of Excellence intake-to-production pipeline.
   - Live **View Reference Postgres RLS SQL** modal (sourced directly from `supabase_rls_governance.sql` with one-click Copy).
   - **Approved Connector Policy Matrix** (editable exclusively by Enterprise CISO).
   - Live **Immutable Audit Log (SIEM Stream)** with JSON payload inspector and role-based surveillance restrictions.
3. **CFO Build-vs-Buy ROI Calculator:**
   - 3 institutional presets (*Multi-Strategy Hedge Fund*, *Mid-Size Asset Manager*, *Tier-1 Investment Bank Division*).
   - Transparent interactive assumptions + conservative **Realization Haircut %** slider + Recharts annual value bridge & 3-year cumulative payback charts.
   - Exposed **Procurement Assumption Audit Table** + print/PDF **CFO Board-Ready Executive Brief** with a 90-day pilot mutual success plan.
4. **Architecture & CISO Q&A:**
   - Three-Plane Financial Services Reference Architecture diagram, 7-point AI-generated code review checklist, and searchable 10-question FinServ CISO security questionnaire.

---

## Automated AppSec & RLS Gate (Executable Evidence)

`ci/finserv-governance-gate.yml` (ready to enable in GitHub Actions) and `npm test` execute strict TypeScript checks (`tsc --noEmit`), production Vite build verification, and 3 Vitest suites (**15/15 passing**):

- `src/__tests__/governanceStaticAudit.test.ts` — Programmatically audits `supabase_rls_governance.sql` (and `supabase/migrations/20261229000000_finserv_rls_governance.sql`) to assert:
  - Every `CREATE TABLE` has both `ENABLE ROW LEVEL SECURITY` and `FORCE ROW LEVEL SECURITY`.
  - Zero permissive `USING (true)` or `WITH CHECK (true)` policies.
  - Every `SECURITY DEFINER` helper pins `SET search_path = public`.
  - `audit_logs` has zero `UPDATE`/`DELETE` policies plus a `BEFORE UPDATE OR DELETE` immutability trigger.
  - Frontend `src/` contains zero `SUPABASE_SERVICE_ROLE_KEY`, `VITE_*SECRET*`, hardcoded API keys, or raw SQL string interpolation.
- `src/__tests__/rbac.test.ts` — Verifies Analyst Restricted-List blocking, CISO-only connector mutation, PM-only internal publish approval, and org-level public export lock.
- `src/__tests__/roiCalculator.test.ts` — Verifies CFO value model invariants, conservative haircut monotonicity, and Year-1 75% CoE onboarding ramp.

---

## Key Files

| File | Purpose |
|---|---|
| `FIN_SERV_CISO_ARCHITECTURE_BRIEF.md` | 3-plane enterprise architecture, 6-point FinServ CISO objection-to-control matrix, 6-gate production-readiness checklist, and 90-day pilot value framework. |
| `supabase_rls_governance.sql` | Executable PostgreSQL / Supabase RLS migration (mirrored at `supabase/migrations/20261229000000_finserv_rls_governance.sql`). |
| `src/lib/rbac.ts` & `src/lib/roiCalculator.ts` | Pure, unit-tested RBAC policy engine and CFO 3-year ROI/NPV/payback model. |
| `ci/finserv-governance-gate.yml` | Reference GitHub Actions CI governance gate modeling mandatory AppSec PR verification before production publish. |

---

## Local Development / Importing into Lovable

```bash
npm install
npm test        # Runs RBAC, ROI & SQL RLS/AppSec static audit
npm run build   # Strict tsc + Vite production build
npm run dev     # Local dev server
```

To deploy this codebase natively inside **Lovable**: download the repository ZIP from GitHub (**Code → Download ZIP**), upload via Lovable’s project import menu, click **Publish**, and connect Lovable’s GitHub sync to track ongoing iterations.
