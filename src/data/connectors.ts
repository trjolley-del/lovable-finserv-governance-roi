import type { ConnectorStatus } from '../lib/rbac';

export interface ConnectorPolicy {
  id: string;
  connectorName: string;
  category: string;
  status: ConnectorStatus;
  dataClassification: string;
  authMode: string;
  updatedBy: string;
  updatedAt: string;
}

export const INITIAL_CONNECTORS: ConnectorPolicy[] = [
  {
    id: 'conn-1',
    connectorName: 'Databricks SQL Warehouse',
    category: 'Enterprise Lakehouse',
    status: 'allowed',
    dataClassification: 'Internal Read-Only',
    authMode: 'OIDC Workload Identity + Unity Catalog',
    updatedBy: 'r.patel.ciso@northstar-cap.com',
    updatedAt: '2026-12-28 14:12 UTC',
  },
  {
    id: 'conn-2',
    connectorName: 'Snowflake Read-Only (Research Mart)',
    category: 'Cloud Data Warehouse',
    status: 'allowed',
    dataClassification: 'Internal Read-Only',
    authMode: 'Key-Pair Auth (Scoped Role: FINSERV_RO)',
    updatedBy: 'r.patel.ciso@northstar-cap.com',
    updatedAt: '2026-12-28 14:15 UTC',
  },
  {
    id: 'conn-3',
    connectorName: 'SEC EDGAR Filing API',
    category: 'Public Regulatory Feed',
    status: 'allowed',
    dataClassification: 'Public Market Data',
    authMode: 'Egress Proxy Allowlist (sec.gov)',
    updatedBy: 'r.patel.ciso@northstar-cap.com',
    updatedAt: '2026-12-27 19:40 UTC',
  },
  {
    id: 'conn-4',
    connectorName: 'Bloomberg / FactSet Internal Proxy',
    category: 'Market Data Gateway',
    status: 'approval_required',
    dataClassification: 'Licensed Entitlements',
    authMode: 'mTLS Internal Gateway + Seat Entitlement Check',
    updatedBy: 'r.patel.ciso@northstar-cap.com',
    updatedAt: '2026-12-29 09:05 UTC',
  },
  {
    id: 'conn-5',
    connectorName: 'Unapproved Public Webhooks / Consumer APIs',
    category: 'External Egress',
    status: 'blocked',
    dataClassification: 'High Exfiltration Risk',
    authMode: 'Denied at Org Egress Policy',
    updatedBy: 'r.patel.ciso@northstar-cap.com',
    updatedAt: '2026-12-26 11:00 UTC',
  },
];
