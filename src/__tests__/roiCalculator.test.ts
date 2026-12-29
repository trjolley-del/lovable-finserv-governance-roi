import { describe, expect, it } from 'vitest';
import {
  ROI_PRESETS,
  calculateEnterpriseRoi,
  formatCurrency,
} from '../lib/roiCalculator';

describe('calculateEnterpriseRoi — CFO business case invariants', () => {
  it('produces positive risk-adjusted annual value and sub-12m payback for all 3 presets', () => {
    for (const [key, preset] of Object.entries(ROI_PRESETS)) {
      const result = calculateEnterpriseRoi(preset);
      expect(result.riskAdjustedNetAnnualValue, `${key} net annual value`).toBeGreaterThan(0);
      expect(result.paybackMonths, `${key} payback months`).toBeGreaterThan(0);
      expect(result.paybackMonths, `${key} payback months < 12`).toBeLessThan(12);
      expect(result.threeYearNpv, `${key} 3-year NPV`).toBeGreaterThan(0);
      expect(result.threeYearRoiPct, `${key} 3-year ROI %`).toBeGreaterThan(100);
      expect(result.yearlyBridge).toHaveLength(3);
    }
  });

  it('strictly reduces reclaimed capacity and delay savings as conservative haircut rises', () => {
    const base = calculateEnterpriseRoi({
      ...ROI_PRESETS.assetManager,
      realizationHaircutPct: 20,
    });
    const stricter = calculateEnterpriseRoi({
      ...ROI_PRESETS.assetManager,
      realizationHaircutPct: 50,
    });

    expect(stricter.riskAdjustedEngCapacityValuePerYear).toBeLessThan(
      base.riskAdjustedEngCapacityValuePerYear
    );
    expect(stricter.costOfDelayAvoidedPerYear).toBeLessThan(base.costOfDelayAvoidedPerYear);
    // Hard cash displaced SaaS is unaffected by soft-savings haircut
    expect(stricter.hardCashDisplacedSaasPerYear).toBe(base.hardCashDisplacedSaasPerYear);
    expect(stricter.threeYearNpv).toBeLessThan(base.threeYearNpv);
  });

  it('models Year 1 75% CoE onboarding ramp below Year 2 steady-state benefit', () => {
    const res = calculateEnterpriseRoi(ROI_PRESETS.hedgeFund);
    expect(res.yearlyBridge[0].riskAdjustedValue).toBeLessThan(
      res.yearlyBridge[1].riskAdjustedValue
    );
    expect(res.yearlyBridge[1].riskAdjustedValue).toBe(res.yearlyBridge[2].riskAdjustedValue);
  });

  it('formats dollar amounts cleanly for CFO tables and executive briefs', () => {
    expect(formatCurrency(1_450_000)).toBe('$1.45M');
    expect(formatCurrency(-320_000)).toBe('-$320,000');
    expect(formatCurrency(42_500)).toBe('$42,500');
  });
});
