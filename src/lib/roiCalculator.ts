export interface RoiInputs {
  scenarioName: string;
  businessBuilders: number; // Analysts, ops, finance, IR
  backlogRequestsPerYear: number; // Internal tool requests/yr stuck in IT queue
  traditionalWeeksPerApp: number; // Wait + build weeks in traditional IT queue
  lovableDaysPerApp: number; // Governed Lovable prototype + GitHub PR review days
  engineerFullyLoadedCost: number; // $/yr fully loaded senior SWE/quant
  displacedSaasSpendPerYear: number; // $/yr legacy point tools retired
  lovableAnnualInvestment: number; // $/yr Enterprise seat + consumption budget
  realizationHaircutPct: number; // Conservative CFO haircut % on soft/capacity savings (0-70)
  discountRatePct: number; // Discount rate for 3-year NPV (default 10%)
}

export interface RoiYearPoint {
  year: string;
  grossValue: number;
  riskAdjustedValue: number;
  investment: number;
  cumulativeNetValue: number;
}

export interface RoiOutputs {
  engHourlyRate: number;
  hoursSavedPerApp: number;
  totalEngHoursReclaimedPerYear: number;
  grossEngCapacityValuePerYear: number;
  riskAdjustedEngCapacityValuePerYear: number;
  hardCashDisplacedSaasPerYear: number;
  costOfDelayAvoidedPerYear: number;
  riskAdjustedGrossBenefitPerYear: number;
  riskAdjustedNetAnnualValue: number;
  paybackMonths: number;
  threeYearNpv: number;
  threeYearRoiPct: number;
  yearlyBridge: RoiYearPoint[];
}

export const ROI_PRESETS: Record<string, RoiInputs> = {
  hedgeFund: {
    scenarioName: 'Multi-Strategy Hedge Fund (150 staff)',
    businessBuilders: 35,
    backlogRequestsPerYear: 18,
    traditionalWeeksPerApp: 7,
    lovableDaysPerApp: 4,
    engineerFullyLoadedCost: 315000,
    displacedSaasSpendPerYear: 140000,
    lovableAnnualInvestment: 150000,
    realizationHaircutPct: 30,
    discountRatePct: 10,
  },
  assetManager: {
    scenarioName: 'Mid-Size Asset Manager (500 staff)',
    businessBuilders: 95,
    backlogRequestsPerYear: 36,
    traditionalWeeksPerApp: 8,
    lovableDaysPerApp: 5,
    engineerFullyLoadedCost: 275000,
    displacedSaasSpendPerYear: 260000,
    lovableAnnualInvestment: 320000,
    realizationHaircutPct: 30,
    discountRatePct: 10,
  },
  investmentBank: {
    scenarioName: 'Tier-1 Investment Bank Division (2,500 staff)',
    businessBuilders: 320,
    backlogRequestsPerYear: 95,
    traditionalWeeksPerApp: 11,
    lovableDaysPerApp: 7,
    engineerFullyLoadedCost: 295000,
    displacedSaasSpendPerYear: 780000,
    lovableAnnualInvestment: 850000,
    realizationHaircutPct: 35,
    discountRatePct: 10,
  },
};

const WORK_HOURS_PER_YEAR = 2000;
const HOURS_PER_WORK_WEEK = 40;
const HOURS_PER_WORK_DAY = 8;

/**
 * CFO-defensible 3-year business value model:
 * - Separates Hard Cash (displaced legacy point-tool SaaS) from Reclaimed Engineering Capacity
 *   and Cost of Delay avoided.
 * - Applies explicit realizationHaircutPct to capacity & delay savings (soft/reclaimed value)
 *   so CFO/procurement teams can stress-test conservatism transparently.
 * - Year 1 applies a 75% adoption ramp-in (accounting for 30-day CISO governance CoE setup);
 *   Years 2 and 3 model steady-state 100% run-rate realization.
 */
export function calculateEnterpriseRoi(inputs: RoiInputs): RoiOutputs {
  const haircutMultiplier = Math.max(0, 1 - inputs.realizationHaircutPct / 100);
  const engHourlyRate = inputs.engineerFullyLoadedCost / WORK_HOURS_PER_YEAR;

  // Engineering effort saved per delivered internal app:
  // Traditional IT build + review consumes ~45% active engineering time across calendar weeks;
  // Lovable governed path shifts prototyping to business builders and leaves ~1.5 eng days of PR/RLS review.
  const traditionalEngHoursPerApp = inputs.traditionalWeeksPerApp * HOURS_PER_WORK_WEEK * 0.45;
  const lovableEngReviewHoursPerApp = inputs.lovableDaysPerApp * HOURS_PER_WORK_DAY * 0.35;
  const hoursSavedPerApp = Math.max(0, traditionalEngHoursPerApp - lovableEngReviewHoursPerApp);

  const totalEngHoursReclaimedPerYear = Math.round(
    hoursSavedPerApp * inputs.backlogRequestsPerYear
  );
  const grossEngCapacityValuePerYear = totalEngHoursReclaimedPerYear * engHourlyRate;
  const riskAdjustedEngCapacityValuePerYear = grossEngCapacityValuePerYear * haircutMultiplier;

  // Hard cash displaced SaaS (subject to modest 15% contract timing friction)
  const hardCashDisplacedSaasPerYear = inputs.displacedSaasSpendPerYear * 0.85;

  // Cost of delay avoided: conservative $4,500/month of analyst/ops friction eliminated per backlog app
  // multiplied by months accelerated and conservative realization haircut.
  const monthsAcceleratedPerApp = Math.max(
    0,
    (inputs.traditionalWeeksPerApp * 7 - inputs.lovableDaysPerApp) / 30
  );
  const grossCostOfDelayPerYear =
    inputs.backlogRequestsPerYear * monthsAcceleratedPerApp * 4500 * 0.5;
  const costOfDelayAvoidedPerYear = grossCostOfDelayPerYear * haircutMultiplier;

  const riskAdjustedGrossBenefitPerYear =
    riskAdjustedEngCapacityValuePerYear +
    hardCashDisplacedSaasPerYear +
    costOfDelayAvoidedPerYear;

  const riskAdjustedNetAnnualValue =
    riskAdjustedGrossBenefitPerYear - inputs.lovableAnnualInvestment;

  const paybackMonths =
    riskAdjustedGrossBenefitPerYear > 0
      ? Number(((inputs.lovableAnnualInvestment / riskAdjustedGrossBenefitPerYear) * 12).toFixed(1))
      : 999;

  // 3-Year cash flow bridge (Year 1 = 75% ramp for CoE setup; Year 2 & 3 = 100% run-rate)
  const ramps = [0.75, 1.0, 1.0];
  const r = inputs.discountRatePct / 100;
  let cumulativeNet = 0;
  let npv = 0;
  let totalThreeYearBenefit = 0;
  const totalThreeYearInvestment = inputs.lovableAnnualInvestment * 3;

  const yearlyBridge: RoiYearPoint[] = ramps.map((ramp, idx) => {
    const yearNum = idx + 1;
    const grossVal =
      (grossEngCapacityValuePerYear +
        inputs.displacedSaasSpendPerYear +
        grossCostOfDelayPerYear) *
      ramp;
    const adjBenefit = riskAdjustedGrossBenefitPerYear * ramp;
    const netCashFlow = adjBenefit - inputs.lovableAnnualInvestment;
    cumulativeNet += netCashFlow;
    totalThreeYearBenefit += adjBenefit;
    npv += netCashFlow / Math.pow(1 + r, yearNum);

    return {
      year: `Year ${yearNum}`,
      grossValue: Math.round(grossVal),
      riskAdjustedValue: Math.round(adjBenefit),
      investment: Math.round(inputs.lovableAnnualInvestment),
      cumulativeNetValue: Math.round(cumulativeNet),
    };
  });

  const threeYearRoiPct =
    totalThreeYearInvestment > 0
      ? Math.round(
          ((totalThreeYearBenefit - totalThreeYearInvestment) / totalThreeYearInvestment) * 100
        )
      : 0;

  return {
    engHourlyRate: Math.round(engHourlyRate),
    hoursSavedPerApp: Number(hoursSavedPerApp.toFixed(1)),
    totalEngHoursReclaimedPerYear,
    grossEngCapacityValuePerYear: Math.round(grossEngCapacityValuePerYear),
    riskAdjustedEngCapacityValuePerYear: Math.round(riskAdjustedEngCapacityValuePerYear),
    hardCashDisplacedSaasPerYear: Math.round(hardCashDisplacedSaasPerYear),
    costOfDelayAvoidedPerYear: Math.round(costOfDelayAvoidedPerYear),
    riskAdjustedGrossBenefitPerYear: Math.round(riskAdjustedGrossBenefitPerYear),
    riskAdjustedNetAnnualValue: Math.round(riskAdjustedNetAnnualValue),
    paybackMonths,
    threeYearNpv: Math.round(npv),
    threeYearRoiPct,
    yearlyBridge,
  };
}

export function formatCurrency(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 1_000_000) {
    return `${sign}$${(abs / 1_000_000).toFixed(2)}M`;
  }
  return `${sign}$${Math.round(abs).toLocaleString('en-US')}`;
}
