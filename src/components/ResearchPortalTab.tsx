import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  EyeOff,
  FileText,
  Lock,
  Power,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { CoverageEquity } from '../data/equities';
import type { FinServRole } from '../lib/rbac';
import {
  ROLE_DIRECTORY,
  canApproveInternalPublish,
  filterEquitiesByRls,
} from '../lib/rbac';

interface ResearchPortalTabProps {
  role: FinServRole;
  equities: CoverageEquity[];
  killSwitchEngaged: boolean;
  onToggleKillSwitch: () => void;
  onApproveInternalPublish: (equity: CoverageEquity) => void;
  onSimulateViolation: (kind: 'unapproved_api' | 'public_restricted_publish') => void;
  lastPolicyBlock: { title: string; detail: string; timestamp: string } | null;
  onDismissPolicyBlock: () => void;
}

export function ResearchPortalTab({
  role,
  equities,
  killSwitchEngaged,
  onToggleKillSwitch,
  onApproveInternalPublish,
  onSimulateViolation,
  lastPolicyBlock,
  onDismissPolicyBlock,
}: ResearchPortalTabProps) {
  const [selectedId, setSelectedId] = useState<string | null>(equities[0]?.id ?? null);
  const perms = ROLE_DIRECTORY[role];
  const visibleEquities = filterEquitiesByRls(equities, role);
  const hiddenCount = equities.length - visibleEquities.length;

  const selectedEquity =
    visibleEquities.find((e) => e.id === selectedId) ?? visibleEquities[0] ?? null;

  const canPublish = canApproveInternalPublish(role);

  return (
    <div className="space-y-6">
      {/* Active RLS Banner */}
      <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 rounded-md bg-emerald-50 p-2 text-emerald-700">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-slate-900">
                  Active Persona: {perms.label}
                </span>
                <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-700">
                  {perms.idpGroup}
                </span>
                {hiddenCount > 0 && (
                  <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800 border border-amber-200">
                    <EyeOff className="h-3.5 w-3.5" />
                    {hiddenCount} Restricted-List rows filtered by Postgres RLS
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-slate-600">{perms.rlsSummary}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onSimulateViolation('unapproved_api')}
              className="inline-flex items-center gap-1.5 rounded-md border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 transition hover:bg-red-100"
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              Simulate: Unapproved API Call
            </button>
            <button
              type="button"
              onClick={() => onSimulateViolation('public_restricted_publish')}
              className="inline-flex items-center gap-1.5 rounded-md border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800 transition hover:bg-amber-100"
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              Simulate: Public Restricted Publish
            </button>
            {perms.canTriggerKillSwitch && (
              <button
                type="button"
                onClick={onToggleKillSwitch}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  killSwitchEngaged
                    ? 'bg-red-600 text-white hover:bg-red-700'
                    : 'bg-slate-900 text-white hover:bg-slate-800'
                }`}
              >
                <Power className="h-3.5 w-3.5" />
                {killSwitchEngaged ? 'Kill-Switch: ACTIVE' : 'CISO Kill-Switch: Armed'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Kill Switch Banner */}
      {killSwitchEngaged && (
        <div className="flex items-center justify-between rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900">
          <div className="flex items-center gap-2 font-medium">
            <Lock className="h-4 w-4 text-red-700" />
            <span>
              CISO Emergency Kill-Switch Active: All outbound connectors and publishing workflows are
              frozen workspace-wide pending AppSec clearance.
            </span>
          </div>
        </div>
      )}

      {/* Policy Block Feedback Banner */}
      {lastPolicyBlock && (
        <div className="flex items-start justify-between gap-4 rounded-lg border border-red-300 bg-red-50 p-4">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-red-900">{lastPolicyBlock.title}</span>
                <span className="rounded bg-red-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-red-800">
                  DENIED · LOGGED TO SIEM
                </span>
              </div>
              <p className="mt-1 text-xs text-red-800">{lastPolicyBlock.detail}</p>
              <p className="mt-1 font-mono text-[11px] text-red-700">
                Audit timestamp: {lastPolicyBlock.timestamp} — inspect full JSON payload in Tab 2
                (CISO Security &amp; Governance CoE).
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onDismissPolicyBlock}
            className="rounded p-1 text-red-700 hover:bg-red-100"
            aria-label="Dismiss policy alert"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Main Split: Coverage Table + Inspection Drawer */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-8 rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                SMID Enterprise Software Coverage ({visibleEquities.length} of {equities.length}{' '}
                rows visible)
              </h2>
              <p className="text-xs text-slate-500">
                Prototype-to-production buy-side portal backed by Postgres Row-Level Security &amp;
                GitHub PR gates
              </p>
            </div>
            <span className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs text-slate-700">
              table: public.coverage_equities
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-2.5">Ticker</th>
                  <th className="px-3 py-2.5">Subsector</th>
                  <th className="px-3 py-2.5 text-right">EV / NTM Rev</th>
                  <th className="px-3 py-2.5 text-right">NTM Growth</th>
                  <th className="px-3 py-2.5 text-right">Rule of 40</th>
                  <th className="px-3 py-2.5">Last SEC Filing</th>
                  <th className="px-3 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleEquities.map((eq) => {
                  const isSelected = selectedEquity?.id === eq.id;
                  return (
                    <tr
                      key={eq.id}
                      onClick={() => setSelectedId(eq.id)}
                      className={`cursor-pointer transition ${
                        isSelected ? 'bg-slate-100/80' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="px-4 py-3">
                        <div className="font-mono font-semibold text-slate-900">{eq.ticker}</div>
                        <div className="text-[11px] text-slate-500">{eq.companyName}</div>
                      </td>
                      <td className="px-3 py-3 text-slate-700">{eq.subsector}</td>
                      <td className="px-3 py-3 text-right font-mono tabular-nums text-slate-900">
                        {eq.evNtmRev.toFixed(1)}x
                      </td>
                      <td className="px-3 py-3 text-right font-mono tabular-nums text-slate-900">
                        {eq.ntmGrowthPct.toFixed(1)}%
                      </td>
                      <td className="px-3 py-3 text-right font-mono tabular-nums">
                        <span
                          className={
                            eq.ruleOf40 >= 40
                              ? 'font-semibold text-emerald-700'
                              : 'text-slate-700'
                          }
                        >
                          {eq.ruleOf40.toFixed(1)}%
                        </span>
                      </td>
                      <td className="px-3 py-3 font-mono text-[11px] text-slate-600">
                        {eq.lastSecFiling}
                      </td>
                      <td className="px-3 py-3">
                        {eq.isRestricted ? (
                          <span className="inline-flex items-center gap-1 rounded bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-700 border border-red-200">
                            <Lock className="h-3 w-3" />
                            Restricted
                          </span>
                        ) : eq.publishedInternal ? (
                          <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 border border-emerald-200">
                            Internal Live
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800 border border-amber-200">
                            Draft Memo
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Side Drawer: Mini DCF + SEC Filing Excerpt + Promote to Prod Checklist */}
        <div className="xl:col-span-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          {selectedEquity ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between border-b border-slate-200 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-base font-bold text-slate-900">
                      {selectedEquity.ticker}
                    </span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                      {selectedEquity.convictionTier}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">{selectedEquity.companyName}</p>
                </div>
                {role === 'portfolio_manager' && !selectedEquity.isRestricted && (
                  <div className="text-right">
                    <div className="text-[11px] uppercase text-slate-500">PM Position</div>
                    <div className="font-mono text-sm font-semibold tabular-nums text-slate-900">
                      {selectedEquity.positionSizeBps} bps
                    </div>
                  </div>
                )}
              </div>

              {/* Mini DCF Sensitivity */}
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Mini DCF Target Sensitivity (Spot: ${selectedEquity.currentPrice})
                </h3>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {[
                    { label: 'Bear', price: selectedEquity.dcfBearTarget, tone: 'text-red-700' },
                    {
                      label: 'Base',
                      price: selectedEquity.dcfBaseTarget,
                      tone: 'text-slate-900',
                    },
                    {
                      label: 'Bull',
                      price: selectedEquity.dcfBullTarget,
                      tone: 'text-emerald-700',
                    },
                  ].map((caseItem) => {
                    const upside =
                      ((caseItem.price - selectedEquity.currentPrice) /
                        selectedEquity.currentPrice) *
                      100;
                    return (
                      <div
                        key={caseItem.label}
                        className="rounded border border-slate-200 bg-slate-50 p-2.5 text-center"
                      >
                        <div className="text-[11px] text-slate-500">{caseItem.label}</div>
                        <div className={`font-mono text-sm font-semibold tabular-nums ${caseItem.tone}`}>
                          ${caseItem.price}
                        </div>
                        <div className="font-mono text-[11px] tabular-nums text-slate-500">
                          {upside >= 0 ? '+' : ''}
                          {upside.toFixed(0)}%
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* SEC Filing Excerpt */}
              <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                  <FileText className="h-3.5 w-3.5 text-slate-500" />
                  SEC Filing Excerpt — {selectedEquity.lastSecFiling}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {selectedEquity.secExcerpt}
                </p>
              </div>

              {/* Promote to Production Governance Checklist */}
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Promote to Production — Governance Gate
                </h3>
                <ul className="mt-2 space-y-2 text-xs">
                  <li className="flex items-center justify-between rounded border border-slate-200 px-3 py-2">
                    <span className="text-slate-700">Automated Security Scan</span>
                    <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Passed
                    </span>
                  </li>
                  <li className="flex items-center justify-between rounded border border-slate-200 px-3 py-2">
                    <span className="text-slate-700">Postgres RLS Negative Tests</span>
                    <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Verified
                    </span>
                  </li>
                  <li className="flex items-center justify-between rounded border border-slate-200 px-3 py-2">
                    <span className="text-slate-700">GitHub Enterprise PR Approved</span>
                    {selectedEquity.governanceChecks.githubPrApproved ? (
                      <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Approved
                      </span>
                    ) : (
                      <span className="font-medium text-amber-700">Awaiting AppSec PR</span>
                    )}
                  </li>
                  <li className="flex items-center justify-between rounded border border-slate-200 px-3 py-2">
                    <span className="text-slate-700">Data Classification</span>
                    <span
                      className={`font-mono text-[11px] font-semibold ${
                        selectedEquity.governanceChecks.dataClassification === 'Internal Only'
                          ? 'text-slate-800'
                          : 'text-red-700'
                      }`}
                    >
                      {selectedEquity.governanceChecks.dataClassification}
                    </span>
                  </li>
                </ul>

                <div className="mt-3">
                  <button
                    type="button"
                    disabled={
                      !canPublish ||
                      selectedEquity.publishedInternal ||
                      selectedEquity.isRestricted ||
                      killSwitchEngaged
                    }
                    onClick={() => onApproveInternalPublish(selectedEquity)}
                    className="w-full rounded-md bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
                  >
                    {selectedEquity.isRestricted
                      ? 'Blocked: Restricted-List Row Cannot Publish'
                      : selectedEquity.publishedInternal
                        ? 'Published Internally (SSO-Only)'
                        : canPublish
                          ? 'Approve Internal SSO Publish (PM Gate)'
                          : 'PM Role Required to Approve Internal Publish'}
                  </button>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
