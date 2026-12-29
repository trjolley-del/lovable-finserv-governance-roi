import { describe, expect, it } from 'vitest';
import { INITIAL_EQUITIES } from '../data/equities';
import {
  ROLE_DIRECTORY,
  canApproveInternalPublish,
  canExportPublicly,
  canMutateConnectorPolicy,
  filterEquitiesByRls,
} from '../lib/rbac';

describe('FinServ RBAC & Postgres RLS parity', () => {
  it('blocks Buy-Side Analysts from seeing any Restricted-List (MNPI) equity rows', () => {
    const analystRows = filterEquitiesByRls(INITIAL_EQUITIES, 'analyst');
    expect(analystRows.some((r) => r.isRestricted)).toBe(false);
    expect(analystRows.length).toBeLessThan(INITIAL_EQUITIES.length);
  });

  it('permits Portfolio Manager, Compliance Officer, and Enterprise CISO to inspect restricted rows', () => {
    for (const role of ['portfolio_manager', 'compliance_officer', 'enterprise_ciso'] as const) {
      const rows = filterEquitiesByRls(INITIAL_EQUITIES, role);
      expect(rows.length).toBe(INITIAL_EQUITIES.length);
      expect(rows.some((r) => r.isRestricted)).toBe(true);
    }
  });

  it('restricts connector policy mutation exclusively to Enterprise CISO', () => {
    expect(canMutateConnectorPolicy('enterprise_ciso')).toBe(true);
    expect(canMutateConnectorPolicy('analyst')).toBe(false);
    expect(canMutateConnectorPolicy('portfolio_manager')).toBe(false);
    expect(canMutateConnectorPolicy('compliance_officer')).toBe(false);
  });

  it('restricts internal publish approval exclusively to Portfolio Manager', () => {
    expect(canApproveInternalPublish('portfolio_manager')).toBe(true);
    expect(canApproveInternalPublish('analyst')).toBe(false);
    expect(canApproveInternalPublish('compliance_officer')).toBe(false);
    expect(canApproveInternalPublish('enterprise_ciso')).toBe(false);
  });

  it('blocks Analysts from org-wide SIEM surveillance and denies public export when org lock is active', () => {
    expect(ROLE_DIRECTORY.analyst.canViewSiemAuditLog).toBe(false);
    expect(ROLE_DIRECTORY.compliance_officer.canViewSiemAuditLog).toBe(true);
    expect(canExportPublicly('portfolio_manager', false)).toBe(false);
    expect(canExportPublicly('enterprise_ciso', false)).toBe(false);
  });
});
