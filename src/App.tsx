import { useState } from 'react';
import {
  Building2,
  Calculator,
  FileSearch,
  Layers,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { INITIAL_AUDIT_EVENTS, type SiemAuditEvent } from './data/auditSeed';
import { INITIAL_CONNECTORS, type ConnectorPolicy } from './data/connectors';
import { INITIAL_EQUITIES, type CoverageEquity } from './data/equities';
import {
  ROLE_DIRECTORY,
  type ConnectorStatus,
  type FinServRole,
  canExportPublicly,
} from './lib/rbac';
import { ArchitectureQaTab } from './components/ArchitectureQaTab';
import { CfoRoiCalculatorTab } from './components/CfoRoiCalculatorTab';
import { CisoGovernanceTab } from './components/CisoGovernanceTab';
import { ResearchPortalTab } from './components/ResearchPortalTab';

type TabKey = 'research' | 'ciso' | 'roi' | 'architecture';

const TABS: Array<{ id: TabKey; label: string; icon: typeof FileSearch }> = [
  { id: 'research', label: 'Buy-Side Research Portal', icon: FileSearch },
  { id: 'ciso', label: 'CISO Security & Governance CoE', icon: ShieldCheck },
  { id: 'roi', label: 'CFO Build-vs-Buy ROI Calculator', icon: Calculator },
  { id: 'architecture', label: 'Architecture & CISO Q&A', icon: Layers },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('research');
  const [role, setRole] = useState<FinServRole>('analyst');
  const [equities, setEquities] = useState<CoverageEquity[]>(INITIAL_EQUITIES);
  const [connectors, setConnectors] = useState<ConnectorPolicy[]>(INITIAL_CONNECTORS);
  const [auditEvents, setAuditEvents] = useState<SiemAuditEvent[]>(INITIAL_AUDIT_EVENTS);
  const [killSwitchEngaged, setKillSwitchEngaged] = useState(false);
  const [lastPolicyBlock, setLastPolicyBlock] = useState<{
    title: string;
    detail: string;
    timestamp: string;
  } | null>(null);

  const appendAuditEvent = (
    actionType: string,
    resource: string,
    outcome: SiemAuditEvent['outcome'],
    metadata: Record<string, unknown>
  ): string => {
    const timestamp = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
    const actor = ROLE_DIRECTORY[role];
    const nextEvent: SiemAuditEvent = {
      id: `evt-${Date.now().toString().slice(-6)}`,
      timestamp,
      actorEmail: actor.actorEmail,
      actorRole: role,
      actionType,
      resource,
      outcome,
      sourceIp: '10.42.14.92',
      metadata,
    };
    setAuditEvents((prev) => [nextEvent, ...prev]);
    return timestamp;
  };

  const handleApproveInternalPublish = (equity: CoverageEquity) => {
    if (role !== 'portfolio_manager' || equity.isRestricted || killSwitchEngaged) return;
    setEquities((prev) =>
      prev.map((item) =>
        item.id === equity.id ? { ...item, publishedInternal: true } : item
      )
    );
    appendAuditEvent('APP_PUBLISHED_INTERNAL', `coverage_equities:${equity.ticker}`, 'ALLOWED', {
      publishScope: 'SSO_INTERNAL_ONLY',
      publicUrlDisabled: true,
      approvedBy: ROLE_DIRECTORY[role].actorEmail,
    });
  };

  const handleSimulateViolation = (kind: 'unapproved_api' | 'public_restricted_publish') => {
    if (kind === 'unapproved_api') {
      const ts = appendAuditEvent(
        'CONNECTOR_BLOCKED',
        'https://api.unapproved-external-webhook.io/v1/dump',
        'DENIED',
        {
          enforcedBy: 'org_egress_allowlist',
          connectorStatus: 'blocked',
          attemptedByRole: role,
        }
      );
      setLastPolicyBlock({
        title: 'Governance Gate Blocked: Unapproved External Connector',
        detail:
          'Outbound request to unapproved external webhook was denied by Org Egress Policy. Only CISO-allowlisted connectors (Databricks, Snowflake RO, SEC EDGAR) are permitted.',
        timestamp: ts,
      });
      return;
    }

    const publicAllowed = canExportPublicly(role, false);
    const ts = appendAuditEvent(
      'EXPORT_DENIED_RESTRICTED_LIST',
      'coverage_equities:ALTR (Public URL Attempt)',
      'DENIED',
      {
        orgPublicPublishingAllowed: publicAllowed,
        rlsPolicy: 'coverage_select_tenant_and_wall',
        sec17a4SurveillanceAlert: true,
      }
    );
    setLastPolicyBlock({
      title: 'Governance Gate Blocked: Public Publishing & Restricted-List Protection',
      detail:
        'Organization policy disables public publishing (`public_publishing_allowed = false`) and Postgres RLS blocks wall-crossed Restricted-List rows from external export. Compliance SIEM alerted.',
      timestamp: ts,
    });
  };

  const handleUpdateConnectorStatus = (connectorId: string, nextStatus: ConnectorStatus) => {
    if (role !== 'enterprise_ciso') return;
    const target = connectors.find((c) => c.id === connectorId);
    if (!target || target.status === nextStatus) return;

    const prevStatus = target.status;
    setConnectors((prev) =>
      prev.map((c) =>
        c.id === connectorId
          ? {
              ...c,
              status: nextStatus,
              updatedBy: ROLE_DIRECTORY[role].actorEmail,
              updatedAt: 'Just now (UTC)',
            }
          : c
      )
    );
    appendAuditEvent('CONNECTOR_POLICY_UPDATED', `connector:${target.connectorName}`, 'ALLOWED', {
      previousStatus: prevStatus,
      newStatus: nextStatus,
      rlsPolicy: 'connectors_ciso_mutate',
    });
  };

  const handleToggleKillSwitch = () => {
    if (role !== 'enterprise_ciso') return;
    const nextState = !killSwitchEngaged;
    setKillSwitchEngaged(nextState);
    appendAuditEvent(
      nextState ? 'WORKSPACE_KILL_SWITCH_ENGAGED' : 'WORKSPACE_KILL_SWITCH_CLEARED',
      'workspace:northstar-finserv-coe',
      nextState ? 'FLAGGED' : 'ALLOWED',
      { killSwitchEngaged: nextState }
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* Institutional Navy Top Bar */}
      <header className="border-b border-slate-800 bg-[#0F172A] text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3.5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-emerald-600/20 text-emerald-400 border border-emerald-500/30">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-sm font-bold tracking-tight sm:text-base">
                  FinServ CoE — Enterprise AI Governance &amp; Value Workbench
                </h1>
                <span className="rounded bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-emerald-300 border border-slate-700">
                  Reference Architecture · Thomas Jolley
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Regulated financial-services blueprint: Okta/SCIM · Postgres RLS · GitHub PR CI
                Gate · CFO Value Model
              </p>
            </div>
          </div>

          {/* Live Persona / Role Switcher */}
          <div className="flex items-center gap-2 rounded-md border border-slate-700 bg-slate-800/80 px-3 py-1.5">
            <UserCheck className="h-4 w-4 text-emerald-400 shrink-0" />
            <label htmlFor="persona-switcher" className="text-xs font-medium text-slate-300">
              Persona:
            </label>
            <select
              id="persona-switcher"
              value={role}
              onChange={(e) => setRole(e.target.value as FinServRole)}
              className="rounded bg-slate-900 px-2 py-1 text-xs font-semibold text-white border border-slate-600 focus:border-emerald-400 focus:outline-none"
            >
              <option value="analyst">Buy-Side Analyst</option>
              <option value="portfolio_manager">Portfolio Manager</option>
              <option value="compliance_officer">Compliance Officer</option>
              <option value="enterprise_ciso">Enterprise CISO</option>
            </select>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="mx-auto max-w-7xl px-4 sm:px-6" aria-label="Workbench navigation">
          <div className="flex gap-1 overflow-x-auto">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 border-b-2 px-3.5 py-2.5 text-xs font-semibold transition ${
                    isActive
                      ? 'border-emerald-400 text-white'
                      : 'border-transparent text-slate-400 hover:border-slate-600 hover:text-slate-200'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        {activeTab === 'research' && (
          <ResearchPortalTab
            role={role}
            equities={equities}
            killSwitchEngaged={killSwitchEngaged}
            onToggleKillSwitch={handleToggleKillSwitch}
            onApproveInternalPublish={handleApproveInternalPublish}
            onSimulateViolation={handleSimulateViolation}
            lastPolicyBlock={lastPolicyBlock}
            onDismissPolicyBlock={() => setLastPolicyBlock(null)}
          />
        )}

        {activeTab === 'ciso' && (
          <CisoGovernanceTab
            role={role}
            connectors={connectors}
            auditEvents={auditEvents}
            onUpdateConnectorStatus={handleUpdateConnectorStatus}
          />
        )}

        {activeTab === 'roi' && <CfoRoiCalculatorTab />}

        {activeTab === 'architecture' && <ArchitectureQaTab />}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-3 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            Built by <strong className="text-slate-700">Thomas Jolley</strong> — Former Buy-Side
            TMT Analyst (Kettle Hill Capital) &amp; AI Systems Builder
          </div>
          <div className="font-mono text-[11px]">
            GitHub: github.com/trjolley-del/lovable-finserv-governance-roi
          </div>
        </div>
      </footer>
    </div>
  );
}
