import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Calculator, FileSpreadsheet, Printer, X } from 'lucide-react';
import {
  ROI_PRESETS,
  type RoiInputs,
  calculateEnterpriseRoi,
  formatCurrency,
} from '../lib/roiCalculator';

export function CfoRoiCalculatorTab() {
  const [inputs, setInputs] = useState<RoiInputs>(ROI_PRESETS.assetManager);
  const [showBriefModal, setShowBriefModal] = useState(false);

  const outputs = useMemo(() => calculateEnterpriseRoi(inputs), [inputs]);

  const bridgeChartData = [
    {
      name: 'Eng Capacity (Adj.)',
      value: outputs.riskAdjustedEngCapacityValuePerYear,
    },
    {
      name: 'Displaced SaaS',
      value: outputs.hardCashDisplacedSaasPerYear,
    },
    {
      name: 'Delay Avoided',
      value: outputs.costOfDelayAvoidedPerYear,
    },
    {
      name: 'Lovable Investment',
      value: -inputs.lovableAnnualInvestment,
    },
  ];

  const updateField = <K extends keyof RoiInputs>(key: K, value: RoiInputs[K]) => {
    setInputs((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="space-y-6">
      {/* Preset Bar & Export CTA */}
      <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Institutional Benchmark Presets
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {Object.entries(ROI_PRESETS).map(([key, preset]) => {
              const active = inputs.scenarioName === preset.scenarioName;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setInputs(preset)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'bg-slate-900 text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {preset.scenarioName}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowBriefModal(true)}
          className="inline-flex items-center justify-center gap-1.5 rounded-md bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800"
        >
          <FileSpreadsheet className="h-4 w-4" />
          Generate CFO Executive Brief (Print / PDF)
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-medium text-slate-500">Risk-Adjusted Net Annual Value</div>
          <div
            className={`mt-1 font-mono text-xl font-bold tabular-nums ${
              outputs.riskAdjustedNetAnnualValue >= 0 ? 'text-emerald-700' : 'text-red-700'
            }`}
          >
            {formatCurrency(outputs.riskAdjustedNetAnnualValue)}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            After {inputs.realizationHaircutPct}% conservative haircut
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-medium text-slate-500">Eng Hours Reclaimed / Yr</div>
          <div className="mt-1 font-mono text-xl font-bold tabular-nums text-slate-900">
            {outputs.totalEngHoursReclaimedPerYear.toLocaleString('en-US')} hrs
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            ~{(outputs.totalEngHoursReclaimedPerYear / 2000).toFixed(1)} FTE senior eng capacity
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-medium text-slate-500">Payback Period</div>
          <div className="mt-1 font-mono text-xl font-bold tabular-nums text-slate-900">
            {outputs.paybackMonths} mo
          </div>
          <div className="mt-1 text-[11px] text-slate-500">Run-rate risk-adjusted benefit</div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-medium text-slate-500">3-Yr Risk-Adjusted ROI / NPV</div>
          <div className="mt-1 font-mono text-xl font-bold tabular-nums text-emerald-700">
            {outputs.threeYearRoiPct}%
          </div>
          <div className="mt-1 font-mono text-[11px] tabular-nums text-slate-600">
            NPV ({inputs.discountRatePct}%): {formatCurrency(outputs.threeYearNpv)}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-medium text-slate-500">Cost of Delay Avoided / Yr</div>
          <div className="mt-1 font-mono text-xl font-bold tabular-nums text-slate-900">
            {formatCurrency(outputs.costOfDelayAvoidedPerYear)}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">Quantified IT backlog compression</div>
        </div>
      </div>

      {/* Sliders + Charts */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Controls Panel */}
        <div className="xl:col-span-5 rounded-lg border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
            <Calculator className="h-4 w-4 text-slate-700" />
            <h2 className="text-sm font-semibold text-slate-900">
              CFO Interactive Assumptions
            </h2>
          </div>

          {[
            {
              label: 'Business Builders (Analysts, Ops, Finance, IR)',
              key: 'businessBuilders' as const,
              min: 10,
              max: 500,
              step: 5,
              fmt: (v: number) => `${v} users`,
            },
            {
              label: 'Internal Software Requests / Yr in IT Backlog',
              key: 'backlogRequestsPerYear' as const,
              min: 5,
              max: 150,
              step: 1,
              fmt: (v: number) => `${v} apps/yr`,
            },
            {
              label: 'Traditional IT Wait + Build Cycle (Weeks)',
              key: 'traditionalWeeksPerApp' as const,
              min: 2,
              max: 24,
              step: 1,
              fmt: (v: number) => `${v} wks`,
            },
            {
              label: 'Lovable Governed Build + PR Review (Days)',
              key: 'lovableDaysPerApp' as const,
              min: 1,
              max: 15,
              step: 1,
              fmt: (v: number) => `${v} days`,
            },
            {
              label: 'Fully Loaded Senior SWE / Quant Annual Cost',
              key: 'engineerFullyLoadedCost' as const,
              min: 220000,
              max: 380000,
              step: 5000,
              fmt: (v: number) => formatCurrency(v),
            },
            {
              label: 'Legacy Point-Solution SaaS Displaced ($/yr)',
              key: 'displacedSaasSpendPerYear' as const,
              min: 0,
              max: 1500000,
              step: 20000,
              fmt: (v: number) => formatCurrency(v),
            },
            {
              label: 'Annual Lovable Enterprise Investment ($/yr)',
              key: 'lovableAnnualInvestment' as const,
              min: 50000,
              max: 1500000,
              step: 10000,
              fmt: (v: number) => formatCurrency(v),
            },
            {
              label: 'Conservative Realization Haircut (CFO Trust Buffer)',
              key: 'realizationHaircutPct' as const,
              min: 0,
              max: 70,
              step: 5,
              fmt: (v: number) => `${v}% haircut`,
            },
          ].map((ctrl) => (
            <div key={ctrl.key}>
              <div className="flex items-center justify-between text-xs">
                <label htmlFor={ctrl.key} className="font-medium text-slate-700">
                  {ctrl.label}
                </label>
                <span className="font-mono font-semibold tabular-nums text-slate-900">
                  {ctrl.fmt(inputs[ctrl.key])}
                </span>
              </div>
              <input
                id={ctrl.key}
                type="range"
                min={ctrl.min}
                max={ctrl.max}
                step={ctrl.step}
                value={inputs[ctrl.key]}
                onChange={(e) => updateField(ctrl.key, Number(e.target.value))}
                className="mt-1.5 h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-slate-900"
              />
            </div>
          ))}
        </div>

        {/* Charts Column */}
        <div className="xl:col-span-7 space-y-6">
          <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-sm font-semibold text-slate-900">
              Annual Risk-Adjusted Value Bridge (Run-Rate $)
            </h3>
            <p className="text-xs text-slate-500">
              Separates hard cash displaced SaaS from conservative reclaimed engineering capacity
              and backlog delay avoided
            </p>
            <div className="mt-4 h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={bridgeChartData} margin={{ top: 8, right: 16, left: 8, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#334155' }} />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#334155' }}
                    tickFormatter={(v) => formatCurrency(Number(v))}
                  />
                  <Tooltip
                    formatter={(value) => formatCurrency(Number(value))}
                    contentStyle={{ fontSize: 12, borderRadius: 6 }}
                  />
                  <Bar dataKey="value" fill="#0F172A" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-sm font-semibold text-slate-900">
              3-Year Cumulative Risk-Adjusted Net Value (75% Yr-1 CoE Ramp)
            </h3>
            <p className="text-xs text-slate-500">
              Models 30-day governance onboarding in Year 1 followed by steady-state run-rate in
              Years 2–3
            </p>
            <div className="mt-4 h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={outputs.yearlyBridge}
                  margin={{ top: 8, right: 16, left: 8, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#334155' }} />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#334155' }}
                    tickFormatter={(v) => formatCurrency(Number(v))}
                  />
                  <Tooltip
                    formatter={(value) => formatCurrency(Number(value))}
                    contentStyle={{ fontSize: 12, borderRadius: 6 }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Area
                    type="monotone"
                    dataKey="riskAdjustedValue"
                    name="Annual Risk-Adjusted Benefit"
                    stroke="#0F172A"
                    fill="#CBD5E1"
                    fillOpacity={0.5}
                  />
                  <Area
                    type="monotone"
                    dataKey="cumulativeNetValue"
                    name="Cumulative Net Value"
                    stroke="#059669"
                    fill="#A7F3D0"
                    fillOpacity={0.45}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Transparent Assumption Audit Table */}
      <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-4 py-3">
          <h3 className="text-sm font-semibold text-slate-900">
            Procurement &amp; CFO Assumption Audit Table (Every Formula Exposed)
          </h3>
          <p className="text-xs text-slate-500">
            Designed to survive finance committee &amp; procurement scrutiny without black-box
            multipliers
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-2.5">Value Lever</th>
                <th className="px-3 py-2.5">Explicit Formula</th>
                <th className="px-3 py-2.5">Risk Haircut</th>
                <th className="px-4 py-2.5 text-right">Annual Output</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="px-4 py-3 font-medium text-slate-900">
                  Reclaimed Engineering Capacity
                </td>
                <td className="px-3 py-3 font-mono text-[11px] text-slate-600">
                  ({inputs.traditionalWeeksPerApp}w × 40h × 0.45 − {inputs.lovableDaysPerApp}d × 8h
                  × 0.35) × {inputs.backlogRequestsPerYear} apps × ${outputs.engHourlyRate}/hr
                </td>
                <td className="px-3 py-3 font-mono tabular-nums text-amber-800">
                  −{inputs.realizationHaircutPct}%
                </td>
                <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums text-slate-900">
                  {formatCurrency(outputs.riskAdjustedEngCapacityValuePerYear)}
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-slate-900">
                  Hard Cash — Displaced Legacy SaaS
                </td>
                <td className="px-3 py-3 font-mono text-[11px] text-slate-600">
                  {formatCurrency(inputs.displacedSaasSpendPerYear)} retired point tools × 85%
                  contract timing realization
                </td>
                <td className="px-3 py-3 font-mono tabular-nums text-slate-600">−15% timing</td>
                <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums text-slate-900">
                  {formatCurrency(outputs.hardCashDisplacedSaasPerYear)}
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-slate-900">
                  Cost of Delay Avoided (Backlog)
                </td>
                <td className="px-3 py-3 font-mono text-[11px] text-slate-600">
                  {inputs.backlogRequestsPerYear} apps × months accelerated × $2,250/mo conservative
                  desk friction
                </td>
                <td className="px-3 py-3 font-mono tabular-nums text-amber-800">
                  −{inputs.realizationHaircutPct}%
                </td>
                <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums text-slate-900">
                  {formatCurrency(outputs.costOfDelayAvoidedPerYear)}
                </td>
              </tr>
              <tr className="bg-slate-50 font-semibold">
                <td className="px-4 py-3 text-slate-900">Less: Lovable Enterprise Investment</td>
                <td className="px-3 py-3 font-mono text-[11px] text-slate-600">
                  Annual Enterprise seats + governed workspace credit budget
                </td>
                <td className="px-3 py-3 font-mono text-slate-600">100% cash</td>
                <td className="px-4 py-3 text-right font-mono tabular-nums text-red-700">
                  −{formatCurrency(inputs.lovableAnnualInvestment)}
                </td>
              </tr>
              <tr className="bg-emerald-50/70 font-bold">
                <td className="px-4 py-3 text-slate-900">Risk-Adjusted Net Annual Value</td>
                <td className="px-3 py-3 font-mono text-[11px] text-slate-700">
                  Sum of Risk-Adjusted Benefits − Annual Enterprise Investment
                </td>
                <td className="px-3 py-3 font-mono text-emerald-800">Auditable</td>
                <td className="px-4 py-3 text-right font-mono tabular-nums text-emerald-800">
                  {formatCurrency(outputs.riskAdjustedNetAnnualValue)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Print-Ready CFO Executive Brief Modal */}
      {showBriefModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-2xl">
            <div className="no-print flex items-center justify-between border-b border-slate-200 px-5 py-3">
              <span className="text-sm font-semibold text-slate-900">
                CFO Board-Ready Executive Business Case
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  <Printer className="h-3.5 w-3.5" /> Print / Save as PDF
                </button>
                <button
                  type="button"
                  onClick={() => setShowBriefModal(false)}
                  className="rounded p-1.5 text-slate-500 hover:bg-slate-100"
                  aria-label="Close CFO brief"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div id="cfo-executive-brief-print" className="overflow-y-auto p-6 space-y-5 text-xs">
              <div className="flex items-start justify-between border-b-2 border-slate-900 pb-3">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Executive Business Case: Governed Enterprise AI App Delivery
                  </h2>
                  <p className="text-slate-600">
                    Profile: <strong>{inputs.scenarioName}</strong> · Conservative Realization
                    Haircut: <strong>{inputs.realizationHaircutPct}%</strong>
                  </p>
                </div>
                <div className="text-right font-mono text-[11px] text-slate-500">
                  <div>Prepared by Thomas Jolley</div>
                  <div>FinServ Value &amp; CoE Framework</div>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-3">
                <div className="rounded border border-slate-200 p-3">
                  <div className="text-[11px] text-slate-500">Net Annual Value</div>
                  <div className="mt-1 font-mono text-base font-bold tabular-nums text-emerald-700">
                    {formatCurrency(outputs.riskAdjustedNetAnnualValue)}
                  </div>
                </div>
                <div className="rounded border border-slate-200 p-3">
                  <div className="text-[11px] text-slate-500">Payback Period</div>
                  <div className="mt-1 font-mono text-base font-bold tabular-nums text-slate-900">
                    {outputs.paybackMonths} mo
                  </div>
                </div>
                <div className="rounded border border-slate-200 p-3">
                  <div className="text-[11px] text-slate-500">3-Year NPV (10%)</div>
                  <div className="mt-1 font-mono text-base font-bold tabular-nums text-slate-900">
                    {formatCurrency(outputs.threeYearNpv)}
                  </div>
                </div>
                <div className="rounded border border-slate-200 p-3">
                  <div className="text-[11px] text-slate-500">3-Year ROI</div>
                  <div className="mt-1 font-mono text-base font-bold tabular-nums text-emerald-700">
                    {outputs.threeYearRoiPct}%
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold uppercase tracking-wider text-slate-700">
                  3-Year Value Bridge (Year 1 = 75% CoE Ramp; Years 2–3 = Steady State)
                </h3>
                <table className="mt-2 w-full border border-slate-200 text-left">
                  <thead className="bg-slate-50 text-[11px] text-slate-600">
                    <tr>
                      <th className="px-3 py-2">Period</th>
                      <th className="px-3 py-2 text-right">Risk-Adjusted Benefit</th>
                      <th className="px-3 py-2 text-right">Enterprise Investment</th>
                      <th className="px-3 py-2 text-right">Cumulative Net Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-mono tabular-nums">
                    {outputs.yearlyBridge.map((row) => (
                      <tr key={row.year}>
                        <td className="px-3 py-2 font-sans font-medium text-slate-900">
                          {row.year}
                        </td>
                        <td className="px-3 py-2 text-right">
                          {formatCurrency(row.riskAdjustedValue)}
                        </td>
                        <td className="px-3 py-2 text-right text-red-700">
                          −{formatCurrency(row.investment)}
                        </td>
                        <td className="px-3 py-2 text-right font-semibold text-emerald-700">
                          {formatCurrency(row.cumulativeNetValue)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div>
                <h3 className="font-semibold uppercase tracking-wider text-slate-700">
                  90-Day Pilot-to-Realized-Value Mutual Success Plan
                </h3>
                <div className="mt-2 grid grid-cols-3 gap-3">
                  <div className="rounded border border-slate-200 bg-slate-50 p-3">
                    <div className="font-semibold text-slate-900">Days 1–30 · Governance CoE</div>
                    <p className="mt-1 text-slate-600">
                      Complete CISO review, bind Okta/Entra SSO + SCIM, enable GitHub PR CI gates,
                      ratify 3 read-only warehouse connectors, lock public publishing off.
                    </p>
                  </div>
                  <div className="rounded border border-slate-200 bg-slate-50 p-3">
                    <div className="font-semibold text-slate-900">Days 31–60 · 3 Flagship Apps</div>
                    <p className="mt-1 text-slate-600">
                      Promote 3 regulated internal apps (Research/SEC Hub, IR/LP Portal, Compliance
                      Intake) through AppSec PR review; capture baseline vs. actual build hours.
                    </p>
                  </div>
                  <div className="rounded border border-slate-200 bg-slate-50 p-3">
                    <div className="font-semibold text-slate-900">Days 61–90 · CFO Audit</div>
                    <p className="mt-1 text-slate-600">
                      Present audited realized metrics (apps in active weekly use, 0 critical
                      findings, displaced point tools, reclaimed eng weeks) to unlock expansion.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
