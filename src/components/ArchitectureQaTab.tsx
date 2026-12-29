import { useMemo, useState } from 'react';
import { CheckSquare, Database, Layers, Search, ShieldCheck, Users } from 'lucide-react';
import { CISO_QA_ITEMS, CODE_AUDIT_CHECKLIST, type CisoQaItem } from '../data/cisoQa';

const CATEGORIES: Array<'All' | CisoQaItem['category']> = [
  'All',
  'Identity & Access',
  'Data & RLS',
  'AppSec & CI/CD',
  'Compliance & SIEM',
];

export function ArchitectureQaTab() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | CisoQaItem['category']>('All');

  const filteredQa = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CISO_QA_ITEMS.filter((item) => {
      const catMatch = category === 'All' || item.category === category;
      const textMatch =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.controlArtifact.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [query, category]);

  return (
    <div className="space-y-6">
      {/* 3-Plane Enterprise Architecture Visual */}
      <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-slate-800" />
          <h2 className="text-sm font-semibold text-slate-900">
            Three-Plane Regulated Financial Services Reference Architecture
          </h2>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          How hedge funds, asset managers, and Tier-1 banks deploy AI-built internal apps without
          violating identity, data-boundary, or SEC audit mandates
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-900">
              <Users className="h-4 w-4 text-slate-700" />
              Plane 1 · Customer IdP &amp; Identity
            </div>
            <ul className="mt-2.5 space-y-1.5 text-xs text-slate-700">
              <li>• Okta / Microsoft Entra ID via SAML 2.0 or OIDC</li>
              <li>• SCIM 2.0 automated provisioning &amp; instant deprovisioning</li>
              <li>• Group-to-workspace &amp; Postgres RBAC role mapping</li>
              <li>• Zero shared service logins or orphan analyst accounts</li>
            </ul>
          </div>

          <div className="rounded-md border border-slate-900/20 bg-slate-900 p-4 text-slate-100">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
              <ShieldCheck className="h-4 w-4" />
              Plane 2 · Build &amp; CI/CD Governance Gate
            </div>
            <ul className="mt-2.5 space-y-1.5 text-xs text-slate-200">
              <li>• Isolated desk workspaces (Tier 0 / 1 / 2 CoE policy)</li>
              <li>• Approved connector allowlist (unapproved webhooks blocked)</li>
              <li>• Bi-directional GitHub Enterprise PR + automated SAST/RLS CI</li>
              <li>• Org publishing lock: SSO-only internal routes (no public URLs)</li>
            </ul>
          </div>

          <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-900">
              <Database className="h-4 w-4 text-slate-700" />
              Plane 3 · Regulated Data &amp; SIEM Plane
            </div>
            <ul className="mt-2.5 space-y-1.5 text-xs text-slate-700">
              <li>• Postgres with ENABLE + FORCE Row-Level Security (RLS)</li>
              <li>• Read-only Snowflake / Databricks via scoped OIDC identities</li>
              <li>• Zero LLM training / ZDR + regional data residency</li>
              <li>• Append-only audit logs streamed to Splunk / Datadog SIEM</li>
            </ul>
          </div>
        </div>
      </div>

      {/* 7-Point Live AI-Generated Code Audit Checklist */}
      <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <CheckSquare className="h-4 w-4 text-emerald-700" />
          <h2 className="text-sm font-semibold text-slate-900">
            7-Point Automated AppSec Audit for AI-Generated TypeScript &amp; SQL
          </h2>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          Enforced directly in this repository’s CI pipeline (
          <span className="font-mono text-slate-700">
            src/__tests__/governanceStaticAudit.test.ts
          </span>
          )
        </p>
        <div className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-2">
          {CODE_AUDIT_CHECKLIST.map((item, idx) => (
            <div
              key={item}
              className="flex items-start gap-2.5 rounded border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700"
            >
              <span className="font-mono font-bold text-emerald-700">0{idx + 1}</span>
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Searchable 10-Question FinServ CISO Security Questionnaire */}
      <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              FinServ CISO Security Review Questionnaire ({filteredQa.length} of{' '}
              {CISO_QA_ITEMS.length})
            </h2>
            <p className="text-xs text-slate-500">
              Concrete architectural primitives mapped to enterprise security &amp; regulatory
              attestations
            </p>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter: SCIM, RLS, SIEM, ZDR, SOC 2..."
              className="w-full rounded-md border border-slate-300 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                category === cat
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="mt-4 divide-y divide-slate-200 border-t border-slate-200">
          {filteredQa.map((item) => (
            <div key={item.id} className="py-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-900">{item.question}</span>
                <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                  {item.category}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{item.answer}</p>
              <div className="mt-2 font-mono text-[11px] text-emerald-700">
                Control artifact: {item.controlArtifact}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
