import { useState } from 'react';
import {
  ArrowRight,
  Check,
  Code2,
  Copy,
  Lock,
  Shield,
  ShieldCheck,
  Terminal,
  X,
} from 'lucide-react';
import type { ConnectorPolicy } from '../data/connectors';
import type { SiemAuditEvent } from '../data/auditSeed';
import type { ConnectorStatus, FinServRole } from '../lib/rbac';
import { ROLE_DIRECTORY, canMutateConnectorPolicy } from '../lib/rbac';
import rlsSqlRaw from '../../supabase_rls_governance.sql?raw';

interface CisoGovernanceTabProps {
  role: FinServRole;
  connectors: ConnectorPolicy[];
  auditEvents: SiemAuditEvent[];
  onUpdateConnectorStatus: (connectorId: string, nextStatus: ConnectorStatus) => void;
}

const PIPELINE_STAGES = [
  {
    step: '01',
    title: 'Sandbox Prototype',
    detail: 'Business builders iterate rapidly in isolated workspaces on synthetic/non-MNPI data.',
    badge: 'Tier 0 · 30-Day TTL',
  },
  {
    step: '02',
    title: 'Automated Code & RLS Scan',
    detail: 'Static checks verify zero VITE_* secret leaks, zero USING(true) RLS, and parameterized SQL.',
    badge: 'CI Security Gate',
  },
  {
    step: '03',
    title: 'GitHub Enterprise PR Review',
    detail: 'Bi-directional Git sync opens a tracked PR requiring AppSec / Platform engineer sign-off.',
    badge: 'Mandatory Approver',
  },
  {
    step: '04',
    title: 'Production Publish (SSO-Only)',
    detail: 'Deployed behind Okta/Entra SSO + CIDR allowlist; public URLs disabled at org policy level.',
    badge: 'Zero Public Exposure',
  },
];

export function CisoGovernanceTab({
  role,
  connectors,
  auditEvents,
  onUpdateConnectorStatus,
}: CisoGovernanceTabProps) {
  const [showSqlModal, setShowSqlModal] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<SiemAuditEvent | null>(
    auditEvents[0] ?? null
  );

  const perms = ROLE_DIRECTORY[role];
  const canEditConnectors = canMutateConnectorPolicy(role);
  const allowedCount = connectors.filter((c) => c.status === 'allowed').length;
  const blockedCount = connectors.filter((c) => c.status === 'blocked').length;

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(rlsSqlRaw);
      setCopiedSql(true);
      setTimeout(() => setCopiedSql(false), 2000);
    } catch {
      setCopiedSql(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-medium text-slate-500">Governed Enterprise Apps</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900">24</div>
          <div className="mt-1 text-[11px] text-emerald-700">100% SSO-only · 0 public URLs</div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-medium text-slate-500">Automated Security Scans</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-emerald-700">
            100%
          </div>
          <div className="mt-1 text-[11px] text-slate-500">SAST + Secret + Postgres RLS gates</div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-medium text-slate-500">Approved Data Connectors</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900">
            {allowedCount}{' '}
            <span className="text-sm font-normal text-slate-500">/ {blockedCount} blocked</span>
          </div>
          <div className="mt-1 text-[11px] text-slate-500">Org-level egress allowlist enforced</div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-medium text-slate-500">High-Risk Findings Open</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-emerald-700">0</div>
          <div className="mt-1 text-[11px] text-slate-500">Last audit: GitHub CI green</div>
        </div>
      </div>

      {/* 4-Stage CoE Intake -> Production Pipeline */}
      <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Center of Excellence: Intake → Production Promotion Gate
            </h2>
            <p className="text-xs text-slate-500">
              Separates rapid domain-expert prototyping from AppSec-reviewed production deployment
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowSqlModal(true)}
            className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
          >
            <Code2 className="h-3.5 w-3.5" />
            View Reference Postgres RLS SQL
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-4">
          {PIPELINE_STAGES.map((stage, idx) => (
            <div
              key={stage.step}
              className="relative flex flex-col justify-between rounded-md border border-slate-200 bg-slate-50 p-3.5"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-slate-400">
                    STAGE {stage.step}
                  </span>
                  <span className="rounded bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-700 border border-slate-200">
                    {stage.badge}
                  </span>
                </div>
                <h3 className="mt-2 text-xs font-semibold text-slate-900">{stage.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{stage.detail}</p>
              </div>
              {idx < PIPELINE_STAGES.length - 1 && (
                <ArrowRight className="hidden lg:block absolute -right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-white text-slate-400" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Approved Connector Policy Matrix */}
      <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Approved Connector Policy Matrix
            </h2>
            <p className="text-xs text-slate-500">
              Backed by RLS policy{' '}
              <span className="font-mono text-slate-700">connectors_ciso_mutate</span> — editable
              exclusively by Enterprise CISO
            </p>
          </div>
          {canEditConnectors ? (
            <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 border border-emerald-200">
              <ShieldCheck className="h-3.5 w-3.5" /> CISO Write Access Active
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
              <Lock className="h-3.5 w-3.5" /> Read-Only ({perms.label}) — Switch to Enterprise CISO
              to edit
            </span>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-2.5">Connector</th>
                <th className="px-3 py-2.5">Category</th>
                <th className="px-3 py-2.5">Auth / Egress Control</th>
                <th className="px-3 py-2.5">Classification</th>
                <th className="px-4 py-2.5">Policy Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {connectors.map((conn) => (
                <tr key={conn.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-medium text-slate-900">{conn.connectorName}</td>
                  <td className="px-3 py-3 text-slate-600">{conn.category}</td>
                  <td className="px-3 py-3 font-mono text-[11px] text-slate-600">
                    {conn.authMode}
                  </td>
                  <td className="px-3 py-3 text-slate-700">{conn.dataClassification}</td>
                  <td className="px-4 py-3">
                    {canEditConnectors ? (
                      <select
                        value={conn.status}
                        onChange={(e) =>
                          onUpdateConnectorStatus(conn.id, e.target.value as ConnectorStatus)
                        }
                        aria-label={`Status for ${conn.connectorName}`}
                        className="rounded border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-900 focus:border-slate-900 focus:outline-none"
                      >
                        <option value="allowed">Allowed</option>
                        <option value="approval_required">Approval Required</option>
                        <option value="blocked">Blocked</option>
                      </select>
                    ) : (
                      <span
                        className={`inline-flex rounded px-2 py-0.5 text-[11px] font-semibold border ${
                          conn.status === 'allowed'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : conn.status === 'approval_required'
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-red-50 text-red-700 border-red-200'
                        }`}
                      >
                        {conn.status === 'allowed'
                          ? 'Allowed'
                          : conn.status === 'approval_required'
                            ? 'Approval Required'
                            : 'Blocked'}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Live Immutable Audit Log (SIEM Stream) */}
      <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-slate-700" />
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Immutable Audit Log (SIEM Stream · {auditEvents.length} events)
              </h2>
              <p className="text-xs text-slate-500">
                Append-only Postgres table protected by{' '}
                <span className="font-mono text-slate-700">trg_audit_logs_immutable</span> (zero
                UPDATE/DELETE)
              </p>
            </div>
          </div>
          <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-700">
            splunk-hec / datadog-siem ready
          </span>
        </div>

        {!perms.canViewSiemAuditLog ? (
          <div className="p-6 text-center">
            <Shield className="mx-auto h-7 w-7 text-amber-600" />
            <h3 className="mt-2 text-sm font-semibold text-slate-900">
              SIEM Audit Surveillance Restricted by Postgres RLS
            </h3>
            <p className="mx-auto mt-1 max-w-lg text-xs text-slate-600">
              Per policy <span className="font-mono">audit_select_privileged</span>, Buy-Side
              Analysts can append events (including denied policy checks) but cannot query
              org-wide SIEM surveillance logs. Switch the top-right persona to{' '}
              <strong>Compliance Officer</strong>, <strong>Portfolio Manager</strong>, or{' '}
              <strong>Enterprise CISO</strong> to inspect live events and JSON payloads.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-8 overflow-x-auto border-b lg:border-b-0 lg:border-r border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-2">Timestamp (UTC)</th>
                    <th className="px-3 py-2">Actor / Role</th>
                    <th className="px-3 py-2">Action</th>
                    <th className="px-3 py-2">Outcome</th>
                    <th className="px-3 py-2">IP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {auditEvents.map((ev) => {
                    const active = selectedEvent?.id === ev.id;
                    return (
                      <tr
                        key={ev.id}
                        onClick={() => setSelectedEvent(ev)}
                        className={`cursor-pointer ${active ? 'bg-slate-100' : 'hover:bg-slate-50'}`}
                      >
                        <td className="px-4 py-2.5 font-mono text-[11px] tabular-nums text-slate-600 whitespace-nowrap">
                          {ev.timestamp.replace('T', ' ').replace('Z', '')}
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="text-slate-900">{ev.actorEmail}</div>
                          <div className="font-mono text-[10px] text-slate-500">{ev.actorRole}</div>
                        </td>
                        <td className="px-3 py-2.5 font-mono text-[11px] font-medium text-slate-800">
                          {ev.actionType}
                        </td>
                        <td className="px-3 py-2.5">
                          <span
                            className={`inline-flex rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                              ev.outcome === 'ALLOWED'
                                ? 'bg-emerald-50 text-emerald-700'
                                : ev.outcome === 'DENIED'
                                  ? 'bg-red-50 text-red-700'
                                  : 'bg-amber-50 text-amber-800'
                            }`}
                          >
                            {ev.outcome}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 font-mono text-[11px] tabular-nums text-slate-500">
                          {ev.sourceIp}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="lg:col-span-4 bg-slate-900 p-4 text-slate-100">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                SIEM JSON Payload Inspector
              </div>
              {selectedEvent && (
                <pre className="mt-2 overflow-x-auto font-mono text-[11px] leading-relaxed text-emerald-300">
                  {JSON.stringify(selectedEvent, null, 2)}
                </pre>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Reference Postgres RLS SQL Modal */}
      {showSqlModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Reference PostgreSQL / Supabase RLS Migration (`supabase_rls_governance.sql`)
                </h3>
                <p className="text-xs text-slate-500">
                  Verified automatically by Vitest CI static audit on every push
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopySql}
                  className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50"
                >
                  {copiedSql ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" /> Copied SQL
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" /> Copy SQL
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setShowSqlModal(false)}
                  className="rounded p-1.5 text-slate-500 hover:bg-slate-100"
                  aria-label="Close SQL modal"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="overflow-auto bg-slate-950 p-5">
              <pre className="font-mono text-xs leading-relaxed text-slate-100">{rlsSqlRaw}</pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
