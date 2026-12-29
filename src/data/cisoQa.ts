export interface CisoQaItem {
  id: string;
  category: 'Identity & Access' | 'Data & RLS' | 'AppSec & CI/CD' | 'Compliance & SIEM';
  question: string;
  answer: string;
  controlArtifact: string;
}

export const CISO_QA_ITEMS: CisoQaItem[] = [
  {
    id: 'qa-1',
    category: 'Identity & Access',
    question: 'How do SSO (SAML/OIDC) and SCIM provisioning ensure departed analysts lose access immediately?',
    answer:
      'Authenticate all users through the firm’s IdP (Okta / Microsoft Entra ID) via SAML 2.0 or OIDC and pair it with SCIM 2.0 lifecycle provisioning. IdP groups map directly to desk-level workspaces and Postgres RBAC roles. Deactivating a user in Okta/Entra revokes workspace access and active sessions automatically with zero orphan credentials.',
    controlArtifact: 'Plane 1 IdP/SCIM Directory -> org_members.role',
  },
  {
    id: 'qa-2',
    category: 'Identity & Access',
    question: 'How do SCIM groups map cleanly to desk workspaces and RBAC roles?',
    answer:
      'Each IdP group (e.g., okta:finserv-tmt-analysts, okta:finserv-compliance-surveillance) maps to a scoped workspace and a strongly typed finserv_role enum. Roles are read from server-verified JWT claims / org_members—never from mutable client headers or frontend state.',
    controlArtifact: 'supabase_rls_governance.sql -> finserv_role enum',
  },
  {
    id: 'qa-3',
    category: 'Data & RLS',
    question: 'How do we guarantee tenant and desk isolation so an analyst cannot query Restricted List rows?',
    answer:
      'Every table uses both ENABLE ROW LEVEL SECURITY and FORCE ROW LEVEL SECURITY. The policy coverage_select_tenant_and_wall filters org_id = current_user_org_id() AND blocks is_restricted = true rows unless current_user_role() is PM, Compliance, or Enterprise CISO. Even raw API manipulation is blocked at the SQL engine layer.',
    controlArtifact: 'coverage_select_tenant_and_wall + negative RLS tests',
  },
  {
    id: 'qa-4',
    category: 'Data & RLS',
    question: 'How do you prevent privilege escalation inside Postgres RLS helper functions?',
    answer:
      'All SECURITY DEFINER helper functions (current_user_org_id(), current_user_role()) explicitly declare SET search_path = public and execute read-only SQL lookups against auth.uid(). Our CI governance gate fails any PR containing SECURITY DEFINER without a pinned search_path or any permissive USING (true) policy.',
    controlArtifact: 'src/__tests__/governanceStaticAudit.test.ts',
  },
  {
    id: 'qa-5',
    category: 'AppSec & CI/CD',
    question: 'How are API keys, warehouse credentials, and secrets protected in AI-generated apps?',
    answer:
      'Zero secrets are permitted in client-side source or VITE_* environment variables (which compile into browser bundles). Credentials live strictly in server-side secret managers / edge-function environment variables or short-lived OIDC workload identities bound to read-only warehouse roles.',
    controlArtifact: 'CI Secret & VITE_* Bundle Leak Gate',
  },
  {
    id: 'qa-6',
    category: 'AppSec & CI/CD',
    question: 'How do you govern AI-generated code so an analyst prototype cannot reach production unreviewed?',
    answer:
      'Enforce a 4-stage Center of Excellence promotion gate: (1) Sandbox prototyping on synthetic data, (2) Automated code/secret/RLS scanning, (3) Bi-directional GitHub Enterprise PR requiring AppSec/Platform approval + passing CI checks, and (4) Internal SSO-only publishing pinned to a reviewed commit SHA.',
    controlArtifact: 'ci/finserv-governance-gate.yml + governanceStaticAudit.test.ts',
  },
  {
    id: 'qa-7',
    category: 'Data & RLS',
    question: 'What about data residency and LLM Zero-Data-Retention (ZDR) on proprietary research?',
    answer:
      'Enterprise contracts enforce zero model training on customer inputs/outputs, configurable regional data residency, and strict retention policies. Architecturally, keep raw MNPI out of prompts by routing generated apps to governed corporate warehouses (Snowflake/Databricks) via scoped APIs or approved MCP servers.',
    controlArtifact: 'Plane 3 Governed Data Connectors & ZDR Policy',
  },
  {
    id: 'qa-8',
    category: 'Compliance & SIEM',
    question: 'How do platform controls align with SOC 2 Type II, ISO 27001, and GDPR?',
    answer:
      'Map enterprise controls across access management (CC6.1/SCIM), change management (CC8.1/GitHub PR gates), automated vulnerability scanning, data classification boundaries, and continuous logging—backed by executable CI evidence on every release.',
    controlArtifact: 'FIN_SERV_CISO_ARCHITECTURE_BRIEF.md Section 3 & 4',
  },
  {
    id: 'qa-9',
    category: 'Compliance & SIEM',
    question: 'How do we stream activity into Splunk / Datadog SIEM for immutable audit trails?',
    answer:
      'Combine two layers: (1) Workspace/platform audit logs (SSO logins, SCIM changes, publishing, connector changes) forwarded to SIEM HEC endpoints; (2) Application-level audit_logs table enforcing INSERT-only RLS policies plus a BEFORE UPDATE OR DELETE Postgres trigger that raises an exception on mutation.',
    controlArtifact: 'trg_audit_logs_immutable in supabase_rls_governance.sql',
  },
  {
    id: 'qa-10',
    category: 'Compliance & SIEM',
    question: 'How do we satisfy FINRA / SEC Rule 17a-4 books-and-records and prevent shadow-app sprawl?',
    answer:
      'Disable public publishing at the org policy level, forward immutable logs to WORM-compliant archive storage (7-year retention), and operate a 3-tier CoE (Tier 0 30-day sandboxes, Tier 1 named-owner desk tools, Tier 2 SRE-approved production apps with workspace credit caps).',
    controlArtifact: 'Org Publishing Lock + 3-Tier CoE Governance Model',
  },
];

export const CODE_AUDIT_CHECKLIST = [
  'Zero missing or permissive RLS policies (reject USING (true) on sensitive tables).',
  'Server-side / SQL authorization — never rely on React conditional rendering alone.',
  'Zero secrets or SUPABASE_SERVICE_ROLE_KEY inside src/ or VITE_* client variables.',
  'Authenticated edge/API routes extracting auth.uid() from verified JWTs, not request bodies.',
  'Parameterized SQL queries only + strict Zod/TypeScript input validation.',
  'SECURITY DEFINER functions always declare SET search_path = public.',
  'Append-only audit logging on privileged transitions + bounded/paginated queries.',
];
