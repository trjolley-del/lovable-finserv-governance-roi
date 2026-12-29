export interface CoverageEquity {
  id: string;
  ticker: string;
  companyName: string;
  subsector: string;
  evNtmRev: number;
  ntmGrowthPct: number;
  ruleOf40: number;
  lastSecFiling: string;
  convictionTier: 'Core' | 'Watchlist' | 'Short' | 'Restricted';
  isRestricted: boolean;
  publishedInternal: boolean;
  positionSizeBps: number;
  dcfBaseTarget: number;
  dcfBullTarget: number;
  dcfBearTarget: number;
  currentPrice: number;
  secExcerpt: string;
  governanceChecks: {
    securityScanPassed: boolean;
    rlsVerified: boolean;
    githubPrApproved: boolean;
    dataClassification: 'Internal Only' | 'MNPI / Restricted';
  };
}

export const INITIAL_EQUITIES: CoverageEquity[] = [
  {
    id: 'eq-1',
    ticker: 'DDOG',
    companyName: 'Datadog, Inc.',
    subsector: 'Cloud Observability',
    evNtmRev: 13.4,
    ntmGrowthPct: 24.5,
    ruleOf40: 49.2,
    lastSecFiling: '10-Q (Q3 2026)',
    convictionTier: 'Core',
    isRestricted: false,
    publishedInternal: true,
    positionSizeBps: 420,
    dcfBaseTarget: 168,
    dcfBullTarget: 204,
    dcfBearTarget: 122,
    currentPrice: 141,
    secExcerpt:
      'Item 7 MD&A: Net retention remained above 115% as multi-product adoption (4+ modules) reached 51% of ARR; enterprise security-monitoring attach accelerated among regulated FSI accounts.',
    governanceChecks: {
      securityScanPassed: true,
      rlsVerified: true,
      githubPrApproved: true,
      dataClassification: 'Internal Only',
    },
  },
  {
    id: 'eq-2',
    ticker: 'GTLB',
    companyName: 'GitLab Inc.',
    subsector: 'DevSecOps Platform',
    evNtmRev: 9.8,
    ntmGrowthPct: 27.1,
    ruleOf40: 38.6,
    lastSecFiling: '10-Q (Q3 2026)',
    convictionTier: 'Core',
    isRestricted: false,
    publishedInternal: true,
    positionSizeBps: 360,
    dcfBaseTarget: 78,
    dcfBullTarget: 96,
    dcfBearTarget: 54,
    currentPrice: 63,
    secExcerpt:
      'Item 2 MD&A: Ultimate tier reached 49% of total ARR driven by enterprise compliance, SAST/DAST gating, and AI-assisted code review governance mandates.',
    governanceChecks: {
      securityScanPassed: true,
      rlsVerified: true,
      githubPrApproved: true,
      dataClassification: 'Internal Only',
    },
  },
  {
    id: 'eq-3',
    ticker: 'ESTC',
    companyName: 'Elastic N.V.',
    subsector: 'Search & SIEM Analytics',
    evNtmRev: 6.4,
    ntmGrowthPct: 16.8,
    ruleOf40: 31.4,
    lastSecFiling: '10-Q (Q2 FY27)',
    convictionTier: 'Watchlist',
    isRestricted: false,
    publishedInternal: false,
    positionSizeBps: 185,
    dcfBaseTarget: 124,
    dcfBullTarget: 149,
    dcfBearTarget: 88,
    currentPrice: 105,
    secExcerpt:
      'Item 7 Risk & Demand: Cloud consumption stabilized sequentially as vector search and SIEM replacement commitments expanded across Tier-2 banks.',
    governanceChecks: {
      securityScanPassed: true,
      rlsVerified: true,
      githubPrApproved: false,
      dataClassification: 'Internal Only',
    },
  },
  {
    id: 'eq-4',
    ticker: 'CFLT',
    companyName: 'Confluent, Inc.',
    subsector: 'Data Streaming Infra',
    evNtmRev: 7.9,
    ntmGrowthPct: 21.3,
    ruleOf40: 29.8,
    lastSecFiling: '10-Q (Q3 2026)',
    convictionTier: 'Watchlist',
    isRestricted: false,
    publishedInternal: false,
    positionSizeBps: 140,
    dcfBaseTarget: 39,
    dcfBullTarget: 48,
    dcfBearTarget: 26,
    currentPrice: 32,
    secExcerpt:
      'Item 2 MD&A: Real-time Kafka/Flink pipelines increasingly adopted as the governed event bus between operational ledgers and enterprise AI agents.',
    governanceChecks: {
      securityScanPassed: true,
      rlsVerified: true,
      githubPrApproved: true,
      dataClassification: 'Internal Only',
    },
  },
  {
    id: 'eq-5',
    ticker: 'NCNO',
    companyName: 'nCino, Inc.',
    subsector: 'Vertical FinServ SaaS',
    evNtmRev: 6.1,
    ntmGrowthPct: 13.4,
    ruleOf40: 30.1,
    lastSecFiling: '10-Q (Q3 FY27)',
    convictionTier: 'Core',
    isRestricted: false,
    publishedInternal: true,
    positionSizeBps: 290,
    dcfBaseTarget: 45,
    dcfBullTarget: 55,
    dcfBearTarget: 31,
    currentPrice: 37,
    secExcerpt:
      'Item 7 MD&A: Commercial lending seat expansion combined with automated credit-memo workflows lifted operating margins by 340 bps YoY.',
    governanceChecks: {
      securityScanPassed: true,
      rlsVerified: true,
      githubPrApproved: true,
      dataClassification: 'Internal Only',
    },
  },
  {
    id: 'eq-6',
    ticker: 'WK',
    companyName: 'Workiva Inc.',
    subsector: 'SEC & Audit Reporting',
    evNtmRev: 6.8,
    ntmGrowthPct: 15.2,
    ruleOf40: 24.9,
    lastSecFiling: '10-Q (Q3 2026)',
    convictionTier: 'Watchlist',
    isRestricted: false,
    publishedInternal: true,
    positionSizeBps: 210,
    dcfBaseTarget: 112,
    dcfBullTarget: 134,
    dcfBearTarget: 81,
    currentPrice: 94,
    secExcerpt:
      'Item 2 MD&A: Assured integrated reporting and SOX audit-trail workflows drove 111% subscription net retention across Fortune 1000 finance orgs.',
    governanceChecks: {
      securityScanPassed: true,
      rlsVerified: true,
      githubPrApproved: true,
      dataClassification: 'Internal Only',
    },
  },
  {
    id: 'eq-7',
    ticker: 'ALTR',
    companyName: 'Project Meridian (Wall-Crossed)',
    subsector: 'Enterprise FinTech / M&A',
    evNtmRev: 8.5,
    ntmGrowthPct: 19.0,
    ruleOf40: 41.0,
    lastSecFiling: '8-K (Confidential NDA)',
    convictionTier: 'Restricted',
    isRestricted: true,
    publishedInternal: false,
    positionSizeBps: 0,
    dcfBaseTarget: 118,
    dcfBullTarget: 138,
    dcfBearTarget: 92,
    currentPrice: 102,
    secExcerpt:
      'RESTRICTED LIST — WALL-CROSSED DATA ROOM: Hidden at PostgreSQL RLS layer for standard Analyst JWTs (`is_restricted = true`). Visible only to PM, Compliance, and Enterprise CISO.',
    governanceChecks: {
      securityScanPassed: true,
      rlsVerified: true,
      githubPrApproved: false,
      dataClassification: 'MNPI / Restricted',
    },
  },
  {
    id: 'eq-8',
    ticker: 'PRVT',
    companyName: 'Project Harbor (PIPE Evaluation)',
    subsector: 'RegTech & Compliance',
    evNtmRev: 5.2,
    ntmGrowthPct: 11.5,
    ruleOf40: 27.3,
    lastSecFiling: '8-K (Restricted Deal)',
    convictionTier: 'Restricted',
    isRestricted: true,
    publishedInternal: false,
    positionSizeBps: 0,
    dcfBaseTarget: 29,
    dcfBullTarget: 36,
    dcfBearTarget: 19,
    currentPrice: 23,
    secExcerpt:
      'RESTRICTED LIST — PIPE DILIGENCE: Protected by `coverage_select_tenant_and_wall` RLS policy. External export and Analyst SELECT queries denied automatically.',
    governanceChecks: {
      securityScanPassed: true,
      rlsVerified: true,
      githubPrApproved: false,
      dataClassification: 'MNPI / Restricted',
    },
  },
];
