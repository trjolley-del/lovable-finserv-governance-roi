export type FinServRole =
  | 'analyst'
  | 'portfolio_manager'
  | 'compliance_officer'
  | 'enterprise_ciso';

export type ConnectorStatus = 'allowed' | 'approval_required' | 'blocked';

export interface RoleMetadata {
  id: FinServRole;
  label: string;
  actorEmail: string;
  idpGroup: string;
  rlsSummary: string;
  canViewRestricted: boolean;
  canEditDraftMemo: boolean;
  canApproveInternalPublish: boolean;
  canMutateConnectors: boolean;
  canViewSiemAuditLog: boolean;
  canTriggerKillSwitch: boolean;
}

export const ROLE_DIRECTORY: Record<FinServRole, RoleMetadata> = {
  analyst: {
    id: 'analyst',
    label: 'Buy-Side Analyst',
    actorEmail: 't.analyst@northstar-cap.com',
    idpGroup: 'okta:finserv-tmt-analysts',
    rlsSummary:
      'Postgres RLS active: non-restricted coverage only (is_restricted = false). Draft memos allowed; external publish, restricted-list rows, and connector mutations blocked at SQL engine layer.',
    canViewRestricted: false,
    canEditDraftMemo: true,
    canApproveInternalPublish: false,
    canMutateConnectors: false,
    canViewSiemAuditLog: false,
    canTriggerKillSwitch: false,
  },
  portfolio_manager: {
    id: 'portfolio_manager',
    label: 'Portfolio Manager',
    actorEmail: 'a.kurita.pm@northstar-cap.com',
    idpGroup: 'okta:finserv-pm-investment-committee',
    rlsSummary:
      'Postgres RLS active: full desk coverage including conviction sizing and internal publish approval. Connector allowlist mutations remain restricted to Enterprise CISO.',
    canViewRestricted: true,
    canEditDraftMemo: true,
    canApproveInternalPublish: true,
    canMutateConnectors: false,
    canViewSiemAuditLog: true,
    canTriggerKillSwitch: false,
  },
  compliance_officer: {
    id: 'compliance_officer',
    label: 'Compliance Officer',
    actorEmail: 'm.chen.cco@northstar-cap.com',
    idpGroup: 'okta:finserv-compliance-surveillance',
    rlsSummary:
      'Postgres RLS active: read-only surveillance across all coverage including Restricted List / Wall-Crossing flags plus full immutable SIEM audit log visibility.',
    canViewRestricted: true,
    canEditDraftMemo: false,
    canApproveInternalPublish: false,
    canMutateConnectors: false,
    canViewSiemAuditLog: true,
    canTriggerKillSwitch: false,
  },
  enterprise_ciso: {
    id: 'enterprise_ciso',
    label: 'Enterprise CISO',
    actorEmail: 'r.patel.ciso@northstar-cap.com',
    idpGroup: 'okta:finserv-appsec-ciso-admins',
    rlsSummary:
      'Postgres RLS active: full security posture visibility, SCIM/SSO group inspection, exclusive UPDATE permission on connector_policies, and workspace Kill-Switch controls.',
    canViewRestricted: true,
    canEditDraftMemo: false,
    canApproveInternalPublish: false,
    canMutateConnectors: true,
    canViewSiemAuditLog: true,
    canTriggerKillSwitch: true,
  },
};

export interface RestrictedRecord {
  isRestricted: boolean;
}

/**
 * Mirrors the PostgreSQL RLS SELECT policy `coverage_select_tenant_and_wall`:
 * Analysts are strictly blocked from viewing rows where is_restricted = true.
 */
export function filterEquitiesByRls<T extends RestrictedRecord>(
  rows: readonly T[],
  role: FinServRole
): T[] {
  const perms = ROLE_DIRECTORY[role];
  if (perms.canViewRestricted) {
    return [...rows];
  }
  return rows.filter((r) => !r.isRestricted);
}

export function canMutateConnectorPolicy(role: FinServRole): boolean {
  return ROLE_DIRECTORY[role].canMutateConnectors;
}

export function canApproveInternalPublish(role: FinServRole): boolean {
  return ROLE_DIRECTORY[role].canApproveInternalPublish;
}

export function canExportPublicly(
  _role: FinServRole,
  orgPublicPublishingAllowed: boolean
): boolean {
  // Org-level publishing control overrides individual roles for regulated tenants
  return orgPublicPublishingAllowed;
}
