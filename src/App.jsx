import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Landmark,
  TrendingUp,
  TrendingDown,
  CreditCard,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Globe,
  DollarSign,
  Layers,
  Activity,
  Check,
  X,
  Search,
  Filter,
  Download,
  Zap,
  Sun,
  Moon,
  HelpCircle,
  Lock,
  Unlock,
  Play,
  Pause,
  ChevronRight,
  Sparkles,
  PieChart,
  Calendar,
} from 'lucide-react';

// ============================================================================
// 1. STATIC REFERENCE DATA, FX RATES, COHORTS & INITIAL SEED LEDGER
// ============================================================================
const WORKSPACES = [
  { id: 'ws-us', name: 'Acme AI Labs Inc. • Series A', region: 'Delaware C-Corp • USD' },
  { id: 'ws-eu', name: 'Acme AI Europe GmbH • EMEA', region: 'Munich Entity • EUR' },
  { id: 'ws-in', name: 'Acme AI India Pvt Ltd • R&D', region: 'Bengaluru & Patna • INR' },
];

const FX_TO_USD = {
  USD: 1.0,
  EUR: 1.08,
  GBP: 1.26,
  INR: 0.0119,
  SGD: 0.745,
};

const CURRENCY_SYMBOLS = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  INR: '₹',
  SGD: 'S$',
};

const INITIAL_VAULTS = [
  {
    id: 'vault-usd-op',
    name: 'USD Operating',
    institution: 'Mercury Checking •• 4410',
    currency: 'USD',
    balance: 1120450.0,
    apy: '0.45% APY',
    accent: 'cyan',
    tag: 'Primary Checking',
  },
  {
    id: 'vault-usd-tbill',
    name: 'USD T-Bill Yield (5.18% APY)',
    institution: 'Treasury Prime •• 9920',
    currency: 'USD',
    balance: 3150000.0,
    apy: '5.18% APY',
    accent: 'emerald',
    tag: 'Sovereign T-Bills',
  },
  {
    id: 'vault-eur',
    name: 'EUR European Ops',
    institution: 'SEPA Instant IBAN •• 7102',
    currency: 'EUR',
    balance: 268518.52,
    apy: '3.40% APY',
    accent: 'violet',
    tag: 'EMEA Settlement',
  },
  {
    id: 'vault-gbp',
    name: 'GBP UK Payroll',
    institution: 'Faster Payments •• 3804',
    currency: 'GBP',
    balance: 126984.13,
    apy: '4.15% APY',
    accent: 'cyan',
    tag: 'UK Payroll & Tax',
  },
  {
    id: 'vault-inr',
    name: 'INR India R&D Hub',
    institution: 'HDFC Corporate •• 6195',
    currency: 'INR',
    balance: 8403361.34,
    apy: '6.25% APY',
    accent: 'amber',
    tag: 'India Engineering',
  },
];

const INITIAL_CARDS = [
  {
    id: 'card-aws',
    label: 'AWS & GPU Cloud',
    holder: 'Infra Ops Bot',
    last4: '8841',
    network: 'Visa Infinite',
    spent: 48200,
    limit: 65000,
    frozen: false,
    gradient: 'from-slate-900 via-indigo-950 to-slate-900',
    accent: 'cyan',
  },
  {
    id: 'card-llm',
    label: 'AI Model APIs',
    holder: 'ML Platform Team',
    last4: '3910',
    network: 'Mastercard World',
    spent: 34900,
    limit: 45000,
    frozen: false,
    gradient: 'from-slate-900 via-emerald-950 to-slate-900',
    accent: 'emerald',
  },
  {
    id: 'card-saas',
    label: 'Global SaaS Tools',
    holder: 'RevOps & Security',
    last4: '7104',
    network: 'Visa Commercial',
    spent: 14650,
    limit: 20000,
    frozen: false,
    gradient: 'from-slate-900 via-violet-950 to-slate-900',
    accent: 'violet',
  },
  {
    id: 'card-travel',
    label: 'Executive Travel',
    holder: 'Founder & GTM',
    last4: '5528',
    network: 'Visa Infinite',
    spent: 6400,
    limit: 15000,
    frozen: false,
    gradient: 'from-slate-900 via-amber-950/70 to-slate-900',
    accent: 'amber',
  },
];

const INITIAL_TRANSACTIONS = [
  {
    id: 'TXN-98421',
    counterparty: 'LinearB Enterprise Renewal',
    category: 'Subscription Inflow',
    direction: 'in',
    currency: 'USD',
    nativeAmount: 48000,
    usdAmount: 48000,
    rail: 'Stripe Enterprise ACH',
    riskScore: 6,
    status: 'Settled',
    timestamp: 'Just now',
    latencyMs: 112,
    fingerprint: 'ACH-US-9921 • Verified',
    location: 'San Francisco, US',
  },
  {
    id: 'TXN-98420',
    counterparty: 'Deutsche Bank Innovation Lab',
    category: 'Subscription Inflow',
    direction: 'in',
    currency: 'EUR',
    nativeAmount: 32500,
    usdAmount: 35100,
    rail: 'SEPA Instant',
    riskScore: 11,
    status: 'Settled',
    timestamp: '4m ago',
    latencyMs: 138,
    fingerprint: 'IBAN-DE89-4410 • Verified',
    location: 'Frankfurt, DE',
  },
  {
    id: 'TXN-98419',
    counterparty: 'US Treasury 3-Month T-Bill Yield',
    category: 'Treasury Yield',
    direction: 'in',
    currency: 'USD',
    nativeAmount: 13598,
    usdAmount: 13598,
    rail: 'Fedwire Custody Sweep',
    riskScore: 1,
    status: 'Settled',
    timestamp: '19m ago',
    latencyMs: 84,
    fingerprint: 'FED-CUSIP-912797',
    location: 'New York, US',
  },
  {
    id: 'TXN-98418',
    counterparty: 'Unverified Card Velocity Probe',
    category: 'Blocked Anomaly',
    direction: 'out',
    currency: 'GBP',
    nativeAmount: 14200,
    usdAmount: 17892,
    rail: 'Virtual Card •• 5528',
    riskScore: 88,
    status: 'Blocked',
    timestamp: '34m ago',
    latencyMs: 42,
    fingerprint: 'BIN-4916-MISMATCH',
    location: 'Unknown Proxy Node',
  },
  {
    id: 'TXN-98417',
    counterparty: 'Grab Financial Group Singapore',
    category: 'Subscription Inflow',
    direction: 'in',
    currency: 'SGD',
    nativeAmount: 28000,
    usdAmount: 20860,
    rail: 'FAST SGD Corporate',
    riskScore: 14,
    status: 'Settled',
    timestamp: '1h ago',
    latencyMs: 149,
    fingerprint: 'DBS-SG-7741 • Verified',
    location: 'Singapore, SG',
  },
  {
    id: 'TXN-98416',
    counterparty: 'RazorpayX India Payroll Batch',
    category: 'Operating Outflow',
    direction: 'out',
    currency: 'INR',
    nativeAmount: 2450000,
    usdAmount: 29155,
    rail: 'IMPS / RTGS Bulk',
    riskScore: 9,
    status: 'Settled',
    timestamp: '2h ago',
    latencyMs: 165,
    fingerprint: 'HDFC-IN-6195 • Approved',
    location: 'Bengaluru, IN',
  },
  {
    id: 'TXN-98415',
    counterparty: 'Monzo Enterprise Platform',
    category: 'Subscription Inflow',
    direction: 'in',
    currency: 'GBP',
    nativeAmount: 19500,
    usdAmount: 24570,
    rail: 'Faster Payments UK',
    riskScore: 8,
    status: 'Settled',
    timestamp: '3h ago',
    latencyMs: 121,
    fingerprint: 'SORT-04-00-04 • Verified',
    location: 'London, UK',
  },
];

const SPIKE_CANDIDATES = [
  {
    counterparty: 'Datadog Global AI Observability',
    category: 'Subscription Inflow',
    direction: 'in',
    currency: 'USD',
    nativeAmount: 42000,
    rail: 'Stripe Enterprise ACH',
    riskScore: 5,
    status: 'Settled',
    latencyMs: 104,
    fingerprint: 'ACH-US-8820 • Verified',
    location: 'New York, US',
  },
  {
    counterparty: 'Siemens Digital Industries EMEA',
    category: 'Subscription Inflow',
    direction: 'in',
    currency: 'EUR',
    nativeAmount: 29000,
    rail: 'SEPA Instant',
    riskScore: 9,
    status: 'Settled',
    latencyMs: 129,
    fingerprint: 'IBAN-DE44-9012 • Verified',
    location: 'Munich, DE',
  },
  {
    counterparty: 'Revolut Treasury Ops UK',
    category: 'Subscription Inflow',
    direction: 'in',
    currency: 'GBP',
    nativeAmount: 22000,
    rail: 'Faster Payments UK',
    riskScore: 7,
    status: 'Settled',
    latencyMs: 118,
    fingerprint: 'SORT-23-69-72 • Verified',
    location: 'London, UK',
  },
  {
    counterparty: 'Zomato Hyperpure Enterprise',
    category: 'Subscription Inflow',
    direction: 'in',
    currency: 'INR',
    nativeAmount: 1850000,
    rail: 'UPI Corporate AutoPay',
    riskScore: 12,
    status: 'Settled',
    latencyMs: 96,
    fingerprint: 'ICICI-IN-3301 • Verified',
    location: 'Gurugram, IN',
  },
  {
    counterparty: 'Sea Limited Cloud Infrastructure',
    category: 'Subscription Inflow',
    direction: 'in',
    currency: 'SGD',
    nativeAmount: 31000,
    rail: 'FAST SGD Corporate',
    riskScore: 10,
    status: 'Settled',
    latencyMs: 134,
    fingerprint: 'UOB-SG-5519 • Verified',
    location: 'Singapore, SG',
  },
];

const HISTORICAL_CASHFLOW_24M = [
  { month: 'Jan 26', inflow: 198000, outflow: 295000, balance: 5380000 },
  { month: 'Feb 26', inflow: 214000, outflow: 301000, balance: 5293000 },
  { month: 'Mar 26', inflow: 231000, outflow: 308000, balance: 5216000 },
  { month: 'Apr 26', inflow: 249000, outflow: 314000, balance: 5151000 },
  { month: 'May 26', inflow: 268000, outflow: 322000, balance: 5097000 },
  { month: 'Jun 26', inflow: 289000, outflow: 335000, balance: 5051000 },
  { month: 'Jul 26', inflow: 304000, outflow: 348000, balance: 5007000 },
  { month: 'Aug 26', inflow: 321000, outflow: 361000, balance: 4967000 },
  { month: 'Sep 26', inflow: 339000, outflow: 374000, balance: 4932000 },
  { month: 'Oct 26', inflow: 358000, outflow: 392000, balance: 4898000 },
  { month: 'Nov 26', inflow: 379000, outflow: 416000, balance: 4861000 },
  { month: 'Dec 26', inflow: 398000, outflow: 438550, balance: 4820450 },
  { month: 'Jan 27 (F)', inflow: 434000, outflow: 446000, balance: 4808450 },
  { month: 'Feb 27 (F)', inflow: 472000, outflow: 454000, balance: 4826450 },
  { month: 'Mar 27 (F)', inflow: 514000, outflow: 463000, balance: 4877450 },
  { month: 'Apr 27 (F)', inflow: 559000, outflow: 472000, balance: 4964450 },
  { month: 'May 27 (F)', inflow: 608000, outflow: 482000, balance: 5090450 },
  { month: 'Jun 27 (F)', inflow: 661000, outflow: 491000, balance: 5260450 },
  { month: 'Jul 27 (F)', inflow: 718000, outflow: 501000, balance: 5477450 },
  { month: 'Aug 27 (F)', inflow: 780000, outflow: 511000, balance: 5746450 },
  { month: 'Sep 27 (F)', inflow: 846000, outflow: 522000, balance: 6070450 },
  { month: 'Oct 27 (F)', inflow: 918000, outflow: 533000, balance: 6455450 },
  { month: 'Nov 27 (F)', inflow: 995000, outflow: 544000, balance: 6906450 },
  { month: 'Dec 27 (F)', inflow: 1078000, outflow: 556000, balance: 7428450 },
];

const NDR_COHORTS = [
  { cohort: 'Jan 2026', startArr: '$420k', values: [100, 102, 105, 108, 111, 114, 116, 119, 121, 122, 123, 124] },
  { cohort: 'Feb 2026', startArr: '$465k', values: [100, 103, 106, 109, 112, 115, 117, 119, 121, 122, 123] },
  { cohort: 'Mar 2026', startArr: '$510k', values: [100, 102, 105, 107, 110, 113, 116, 118, 120, 121] },
  { cohort: 'Apr 2026', startArr: '$545k', values: [100, 103, 106, 109, 112, 115, 117, 119, 120] },
  { cohort: 'May 2026', startArr: '$590k', values: [100, 102, 105, 108, 111, 114, 116, 118] },
  { cohort: 'Jun 2026', startArr: '$640k', values: [100, 104, 107, 110, 113, 115, 117] },
  { cohort: 'Jul 2026', startArr: '$695k', values: [100, 103, 106, 109, 112, 114] },
  { cohort: 'Aug 2026', startArr: '$740k', values: [100, 102, 105, 108, 111] },
  { cohort: 'Sep 2026', startArr: '$810k', values: [100, 103, 107, 110] },
  { cohort: 'Oct 2026', startArr: '$885k', values: [100, 104, 107] },
  { cohort: 'Nov 2026', startArr: '$960k', values: [100, 103] },
  { cohort: 'Dec 2026', startArr: '$1.04M', values: [100] },
];

const ENTERPRISE_INVOICES = [
  { id: 'INV-2026-409', customer: 'LinearB Global Inc.', tier: 'Enterprise Annual', mrr: 16000, acv: 192000, ndr: '126%', status: 'Paid', dueDate: 'Dec 12, 2026' },
  { id: 'INV-2026-408', customer: 'Deutsche Bank AI Lab', tier: 'Enterprise Annual', mrr: 14500, acv: 174000, ndr: '122%', status: 'Paid', dueDate: 'Dec 10, 2026' },
  { id: 'INV-2026-407', customer: 'Grab Financial Singapore', tier: 'Enterprise Annual', mrr: 12800, acv: 153600, ndr: '119%', status: 'Paid', dueDate: 'Dec 08, 2026' },
  { id: 'INV-2026-406', customer: 'VeloPay Technologies', tier: 'Growth Pro', mrr: 4800, acv: 57600, ndr: '114%', status: 'Scheduled', dueDate: 'Dec 18, 2026' },
  { id: 'INV-2026-405', customer: 'Nordic Freight Systems', tier: 'Enterprise Annual', mrr: 11200, acv: 134400, ndr: '124%', status: 'Paid', dueDate: 'Dec 04, 2026' },
  { id: 'INV-2026-404', customer: 'Kinetix Robotics Corp', tier: 'Growth Pro', mrr: 3900, acv: 46800, ndr: '111%', status: 'Paid', dueDate: 'Dec 02, 2026' },
  { id: 'INV-2026-403', customer: 'Studio Arc Design', tier: 'Starter Team', mrr: 850, acv: 10200, ndr: '102%', status: 'Scheduled', dueDate: 'Dec 20, 2026' },
];

const SCENARIO_PRESETS = [
  {
    id: 'base',
    label: 'Base Case',
    badge: 'Balanced',
    mrrGrowthRate: 11,
    computeSpend: 110000,
    plannedHires: 4,
    tbillAllocation: 75,
  },
  {
    id: 'hypergrowth',
    label: 'Hyper-Growth Hiring',
    badge: 'Aggressive',
    mrrGrowthRate: 19,
    computeSpend: 185000,
    plannedHires: 14,
    tbillAllocation: 60,
  },
  {
    id: 'lean',
    label: 'Default Alive / Lean',
    badge: 'Profitable',
    mrrGrowthRate: 14,
    computeSpend: 68000,
    plannedHires: 1,
    tbillAllocation: 90,
  },
];

// ============================================================================
// 2. FORMATTING & SIMULATION MATH UTILITIES
// ============================================================================
function formatUSD(value, decimals = 0) {
  const num = Number(value) || 0;
  return num.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function formatCompactUSD(value) {
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(2)}M`;
  if (abs >= 1_000) return `${sign}$${(abs / 1_000).toFixed(0)}k`;
  return `${sign}$${abs.toFixed(0)}`;
}

function formatNativeCurrency(amount, currency) {
  const sym = CURRENCY_SYMBOLS[currency] || '$';
  const decimals = currency === 'INR' ? 0 : 2;
  return `${sym}${Number(amount).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

function buildSparklinePath(points, width = 110, height = 34) {
  if (!points || points.length === 0) return { line: '', area: '' };
  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = Math.max(1, max - min);
  const coords = points.map((v, i) => {
    const x = (i / Math.max(1, points.length - 1)) * width;
    const y = height - 4 - ((v - min) / span) * (height - 8);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const line = `M ${coords.join(' L ')}`;
  const area = `${line} L ${width},${height} L 0,${height} Z`;
  return { line, area };
}

// ============================================================================
// 3. MAIN APPLICATION COMPONENT — VAULTPULSE OS
// ============================================================================
export default function App() {
  // Theme persisted in localStorage ('dark' Institutional Obsidian default, 'light' Executive Daylight)
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('vaultpulse_theme_v1');
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('vaultpulse_theme_v1', theme);
    } catch {
      // Ignore storage restrictions
    }
  }, [theme]);

  // Active Navigation Module ('overview' | 'simulator' | 'treasury' | 'cohorts')
  const [activeTab, setActiveTab] = useState('overview');
  const [workspaceId, setWorkspaceId] = useState(WORKSPACES[0].id);

  // Core Live Treasury & SaaS Metrics State
  const [liquidity, setLiquidity] = useState(4820450.0);
  const [mrr, setMrr] = useState(318400);
  const [spikePulse, setSpikePulse] = useState(false);

  // Simulator Sliders persisted in localStorage
  const [simSettings, setSimSettings] = useState(() => {
    try {
      const raw = localStorage.getItem('vaultpulse_sim_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.mrrGrowthRate === 'number') return parsed;
      }
    } catch {
      // Ignore
    }
    return {
      mrrGrowthRate: 11,
      computeSpend: 110000,
      plannedHires: 4,
      tbillAllocation: 75,
    };
  });

  useEffect(() => {
    try {
      localStorage.setItem('vaultpulse_sim_v1', JSON.stringify(simSettings));
    } catch {
      // Ignore
    }
  }, [simSettings]);

  // Virtual Cards persisted in localStorage (freeze states & spend limits)
  const [cards, setCards] = useState(() => {
    try {
      const raw = localStorage.getItem('vaultpulse_cards_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore
    }
    return INITIAL_CARDS;
  });

  useEffect(() => {
    try {
      localStorage.setItem('vaultpulse_cards_v1', JSON.stringify(cards));
    } catch {
      // Ignore
    }
  }, [cards]);

  // Multi-Currency Vaults State
  const [vaults, setVaults] = useState(INITIAL_VAULTS);
  const [fxFromId, setFxFromId] = useState('vault-usd-op');
  const [fxToId, setFxToId] = useState('vault-usd-tbill');
  const [fxAmount, setFxAmount] = useState('150000');
  const [toastBanner, setToastBanner] = useState(null);

  const showToast = useCallback((message, tone = 'emerald') => {
    setToastBanner({ message, tone, id: Date.now() });
    setTimeout(() => {
      setToastBanner((curr) => (curr && curr.message === message ? null : curr));
    }, 3400);
  }, []);

  // Global Transaction Stream & Inspector Drawer State
  const [transactions, setTransactions] = useState(INITIAL_TRANSACTIONS);
  const [txFilter, setTxFilter] = useState('all'); // 'all' | 'settled' | 'yield' | 'risk'
  const [txSearch, setTxSearch] = useState('');
  const [autoStream, setAutoStream] = useState(false);
  const [selectedTxId, setSelectedTxId] = useState(null);

  // Cashflow Chart Timeframe & Hover Crosshair State
  const [timeframe, setTimeframe] = useState('12M'); // '3M' | '6M' | '12M' | '24M'
  const [hoverCashIdx, setHoverCashIdx] = useState(null);

  // Runway Simulator Chart Hover Crosshair State
  const [hoverSimIdx, setHoverSimIdx] = useState(null);

  // Cohort Heatmap Hover Cell & Invoice Filter State
  const [hoveredCohortCell, setHoveredCohortCell] = useState({
    cohort: 'Jan 2026',
    monthIdx: 11,
    value: 124,
    startArr: '$420k',
  });
  const [invoiceFilter, setInvoiceFilter] = useState('All');
  const [invoiceSearch, setInvoiceSearch] = useState('');

  // Quick Guide Modal
  const [guideOpen, setGuideOpen] = useState(false);

  // ==========================================================================
  // 4. REAL-TIME RUNWAY & 24-MONTH PROJECTION MODELING ENGINE
  // ==========================================================================
  const runwayModel = useMemo(() => {
    const monthlyYieldRate = (0.0518 * (simSettings.tbillAllocation / 100)) / 12;
    const currentMonthlyYield = liquidity * monthlyYieldRate;
    const grossMargin = 0.85;
    const fixedGnaOutflow = 261046;
    const hiringMonthlyCost = simSettings.plannedHires * 14500;
    const totalMonth1Outflow =
      simSettings.computeSpend + hiringMonthlyCost + fixedGnaOutflow;
    const totalMonth1Inflow = mrr * grossMargin + currentMonthlyYield;
    const netMonthlyBurn = Math.round(totalMonth1Outflow - totalMonth1Inflow);

    // Simulate 24 months forward
    const points = [];
    let runningCash = liquidity;
    let runningMrr = mrr;
    let breakEvenMonth = netMonthlyBurn <= 0 ? 1 : null;
    let zeroCashMonth = null;

    for (let m = 1; m <= 24; m++) {
      if (m > 1) {
        runningMrr = runningMrr * (1 + simSettings.mrrGrowthRate / 100);
      }
      const mYield = Math.max(0, runningCash) * monthlyYieldRate;
      const mInflow = runningMrr * grossMargin + mYield;
      const mOutflow =
        simSettings.computeSpend +
        hiringMonthlyCost +
        fixedGnaOutflow +
        (m - 1) * 1800; // modest infra scaling
      const mNet = mInflow - mOutflow;
      runningCash = runningCash + mNet;

      if (breakEvenMonth === null && mNet >= 0) {
        breakEvenMonth = m;
      }
      if (zeroCashMonth === null && runningCash <= 0) {
        zeroCashMonth = m;
      }

      points.push({
        monthNum: m,
        label: `M${m}`,
        cash: Math.round(runningCash),
        inflow: Math.round(mInflow),
        outflow: Math.round(mOutflow),
        netCashflow: Math.round(mNet),
        mrr: Math.round(runningMrr),
      });
    }

    const rawRunwayMonths =
      netMonthlyBurn <= 0
        ? Infinity
        : Number((liquidity / Math.max(1, netMonthlyBurn)).toFixed(1));

    const isProfitable =
      netMonthlyBurn <= 0 ||
      (zeroCashMonth === null &&
        breakEvenMonth !== null &&
        points[23].cash > liquidity * 0.65 &&
        simSettings.mrrGrowthRate >= 15);

    const effectiveApy = (5.18 * (simSettings.tbillAllocation / 100) + 0.45 * (1 - simSettings.tbillAllocation / 100)).toFixed(2);

    return {
      netMonthlyBurn,
      rawRunwayMonths,
      isProfitable,
      breakEvenMonth,
      zeroCashMonth,
      points,
      endingCash24M: points[23]?.cash ?? liquidity,
      annualizedYield: Math.round(currentMonthlyYield * 12),
      effectiveApy,
    };
  }, [liquidity, mrr, simSettings]);

  // ==========================================================================
  // 5. LIVE PAYMENT SPIKE & AUTO-STREAM ENGINE
  // ==========================================================================
  const spikeCursorRef = useRef(0);

  const triggerPaymentSpike = useCallback(
    (count = 3) => {
      const addedTxs = [];
      let deltaUsd = 0;
      let deltaMrr = 0;

      for (let i = 0; i < count; i++) {
        const template =
          SPIKE_CANDIDATES[spikeCursorRef.current % SPIKE_CANDIDATES.length];
        spikeCursorRef.current += 1;
        const usdAmt = Math.round(
          template.nativeAmount * (FX_TO_USD[template.currency] || 1)
        );
        deltaUsd += usdAmt;
        deltaMrr += Math.round(usdAmt * 0.25);

        addedTxs.push({
          ...template,
          id: `TXN-${Math.floor(10000 + Math.random() * 89999)}`,
          usdAmount: usdAmt,
          timestamp: 'Just now',
          isNew: true,
        });
      }

      setLiquidity((prev) => Number((prev + deltaUsd).toFixed(2)));
      setMrr((prev) => prev + deltaMrr);
      setVaults((prev) =>
        prev.map((v) =>
          v.id === 'vault-usd-op' ? { ...v, balance: v.balance + deltaUsd } : v
        )
      );
      setTransactions((prev) => [...addedTxs, ...prev].slice(0, 28));
      setSpikePulse(true);
      setTimeout(() => setSpikePulse(false), 1100);

      if (count > 1) {
        showToast(
          `Payment Spike Captured: +${formatUSD(deltaUsd)} Liquidity & +${formatUSD(
            deltaMrr
          )} Net MRR`,
          'emerald'
        );
      }
    },
    [showToast]
  );

  useEffect(() => {
    if (!autoStream) return;
    const interval = setInterval(() => {
      triggerPaymentSpike(1);
    }, 3200);
    return () => clearInterval(interval);
  }, [autoStream, triggerPaymentSpike]);

  // ==========================================================================
  // 6. CHART DATASETS & INTERACTIVE HOVER HANDLERS
  // ==========================================================================
  const cashflowSeries = useMemo(() => {
    const base = HISTORICAL_CASHFLOW_24M.map((item, idx) =>
      idx === 11
        ? {
            ...item,
            inflow: Math.round(mrr * 1.25),
            balance: Math.round(liquidity),
          }
        : item
    );
    if (timeframe === '3M') return base.slice(9, 12);
    if (timeframe === '6M') return base.slice(6, 12);
    if (timeframe === '24M') return base;
    return base.slice(0, 12);
  }, [timeframe, mrr, liquidity]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      if (txFilter === 'settled' && tx.status !== 'Settled') return false;
      if (txFilter === 'yield' && tx.category !== 'Treasury Yield') return false;
      if (txFilter === 'risk' && tx.riskScore < 50 && tx.status !== 'Blocked')
        return false;
      const q = txSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        tx.counterparty.toLowerCase().includes(q) ||
        tx.id.toLowerCase().includes(q) ||
        tx.currency.toLowerCase().includes(q) ||
        tx.rail.toLowerCase().includes(q)
      );
    });
  }, [transactions, txFilter, txSearch]);

  const selectedTx = useMemo(
    () => transactions.find((t) => t.id === selectedTxId) || null,
    [transactions, selectedTxId]
  );

  const handleTxAction = (txId, actionType) => {
    const target = transactions.find((t) => t.id === txId);
    if (!target) return;

    if (actionType === 'approve') {
      setTransactions((prev) =>
        prev.map((t) =>
          t.id === txId ? { ...t, status: 'Settled', riskScore: 12 } : t
        )
      );
      showToast(`Transaction ${txId} approved & cleared by AI Risk Policy.`, 'emerald');
    } else if (actionType === 'refund') {
      if (target.status !== 'Refunded') {
        setLiquidity((prev) => Math.max(0, prev - target.usdAmount));
        setTransactions((prev) =>
          prev.map((t) => (t.id === txId ? { ...t, status: 'Refunded' } : t))
        );
        showToast(
          `Refund of ${formatUSD(target.usdAmount)} initiated for ${target.counterparty}.`,
          'amber'
        );
      }
    } else if (actionType === 'receipt') {
      const receiptText = JSON.stringify(
        {
          receipt_issuer: 'VaultPulse Treasury OS',
          transaction_id: target.id,
          counterparty: target.counterparty,
          native_amount: `${target.nativeAmount} ${target.currency}`,
          usd_equivalent: target.usdAmount,
          rail: target.rail,
          ai_risk_score: target.riskScore,
          status: target.status,
          verified_at: new Date().toISOString(),
        },
        null,
        2
      );
      navigator.clipboard?.writeText(receiptText);
      showToast(`Signed JSON Receipt for ${txId} copied to clipboard.`, 'cyan');
    }
  };

  // Instant FX Transfer & Treasury Sweep Execution
  const handleExecuteFxSweep = (e) => {
    e.preventDefault();
    const numericAmt = parseFloat(fxAmount);
    if (!numericAmt || numericAmt <= 0 || fxFromId === fxToId) return;

    const fromVault = vaults.find((v) => v.id === fxFromId);
    const toVault = vaults.find((v) => v.id === fxToId);
    if (!fromVault || !toVault) return;

    const clampedSourceAmt = Math.min(numericAmt, fromVault.balance);
    if (clampedSourceAmt <= 0) return;

    const usdValue = clampedSourceAmt * (FX_TO_USD[fromVault.currency] || 1);
    const targetAmt = usdValue / (FX_TO_USD[toVault.currency] || 1);

    setVaults((prev) =>
      prev.map((v) => {
        if (v.id === fromVault.id) {
          return { ...v, balance: Math.max(0, v.balance - clampedSourceAmt) };
        }
        if (v.id === toVault.id) {
          return { ...v, balance: v.balance + targetAmt };
        }
        return v;
      })
    );

    const sweepTx = {
      id: `FX-${Math.floor(10000 + Math.random() * 89999)}`,
      counterparty: `Treasury Sweep: ${fromVault.currency} → ${toVault.currency}`,
      category: 'Treasury Yield',
      direction: 'in',
      currency: toVault.currency,
      nativeAmount: Number(targetAmt.toFixed(2)),
      usdAmount: Math.round(usdValue),
      rail: 'VaultPulse Instant FX (0 bps)',
      riskScore: 2,
      status: 'Settled',
      timestamp: 'Just now',
      latencyMs: 64,
      fingerprint: `${fromVault.currency}/${toVault.currency} • Spot Mid`,
      location: 'Global Custody Mesh',
    };

    setTransactions((prev) => [sweepTx, ...prev]);
    showToast(
      `Swept ${formatNativeCurrency(clampedSourceAmt, fromVault.currency)} → ${formatNativeCurrency(
        targetAmt,
        toVault.currency
      )} at 0.00% FX markup`,
      'cyan'
    );
  };

  // Virtual Card Controls
  const toggleCardFreeze = (cardId) => {
    setCards((prev) =>
      prev.map((c) => {
        if (c.id !== cardId) return c;
        const nextFrozen = !c.frozen;
        showToast(
          `${c.label} (••${c.last4}) ${nextFrozen ? 'frozen immediately' : 'unfrozen & active'}.`,
          nextFrozen ? 'amber' : 'emerald'
        );
        return { ...c, frozen: nextFrozen };
      })
    );
  };

  const updateCardLimit = (cardId, newLimit) => {
    const safeLimit = Math.max(2000, Math.min(250000, Number(newLimit) || 5000));
    setCards((prev) =>
      prev.map((c) => (c.id === cardId ? { ...c, limit: safeLimit } : c))
    );
  };

  // ==========================================================================
  // 7. THEME TOKENS (OBSIDIAN DARK VS. EXECUTIVE DAYLIGHT MODE)
  // ============================================================================
  const isDark = theme === 'dark';

  const ui = isDark
    ? {
        page: 'bg-[#06090F] text-slate-100',
        header: 'bg-[#080C15]/95 border-slate-800/85 backdrop-blur-md',
        card: 'bg-[#0C111D] border-slate-800/90 shadow-[0_14px_34px_rgba(0,0,0,0.45)]',
        subCard: 'bg-[#111827]/85 border-slate-800',
        muted: 'text-slate-400',
        input: 'bg-[#06090F] border-slate-700/90 text-slate-100 placeholder-slate-500',
        hover: 'hover:bg-slate-800/70',
        divider: 'border-slate-800/80',
        gridStroke: 'rgba(148, 163, 184, 0.12)',
      }
    : {
        page: 'bg-[#F8FAFC] text-slate-900',
        header: 'bg-white/95 border-slate-200/95 backdrop-blur-md',
        card: 'bg-white border-slate-200/95 shadow-[0_10px_28px_rgba(15,23,42,0.06)]',
        subCard: 'bg-slate-50 border-slate-200/90',
        muted: 'text-slate-500',
        input: 'bg-white border-slate-300 text-slate-900 placeholder-slate-400',
        hover: 'hover:bg-slate-100',
        divider: 'border-slate-200',
        gridStroke: 'rgba(100, 116, 139, 0.15)',
      };

  // Sparkline SVG geometries for top 4 KPI cards
  const liquiditySpark = useMemo(
    () =>
      buildSparklinePath([
        4410000,
        4490000,
        4560000,
        4610000,
        4695000,
        4760000,
        liquidity,
      ]),
    [liquidity]
  );
  const mrrSpark = useMemo(
    () =>
      buildSparklinePath([238000, 251000, 266000, 279000, 294000, 306000, mrr]),
    [mrr]
  );
  const burnSpark = useMemo(
    () =>
      buildSparklinePath([
        168000,
        162000,
        158000,
        151000,
        149000,
        145000,
        Math.max(0, runwayModel.netMonthlyBurn),
      ]),
    [runwayModel.netMonthlyBurn]
  );
  const runwaySpark = useMemo(
    () =>
      buildSparklinePath(
        runwayModel.points.slice(0, 8).map((p) => Math.max(0, p.cash))
      ),
    [runwayModel.points]
  );

  // ==========================================================================
  // 8. RENDER CLEAN, WIDE, UNCLIPPED ENTERPRISE FINTECH OS
  // ==========================================================================
  return (
    <div className={`min-h-dvh w-full flex flex-col ${ui.page}`}>
      {/* TOP EXECUTIVE HEADER BAR */}
      <header className={`sticky top-0 z-30 border-b ${ui.header}`}>
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Brand & Workspace Selector */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-500 flex items-center justify-center text-slate-950 shadow-md shadow-emerald-500/20 shrink-0">
              <Landmark className="w-5 h-5 stroke-[2.25]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-bold tracking-tight text-base">
                  VaultPulse
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  <Sparkles className="w-2.5 h-2.5" />
                  Treasury OS
                </span>
              </div>
              <select
                value={workspaceId}
                onChange={(e) => setWorkspaceId(e.target.value)}
                aria-label="Select Workspace Entity"
                className={`mt-0.5 text-xs font-medium bg-transparent focus:outline-none cursor-pointer truncate max-w-[210px] sm:max-w-xs ${ui.muted}`}
              >
                {WORKSPACES.map((ws) => (
                  <option
                    key={ws.id}
                    value={ws.id}
                    className={isDark ? 'bg-[#0C111D] text-slate-100' : 'bg-white text-slate-900'}
                  >
                    {ws.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 4 Clean Top Navigation Module Pills */}
          <nav
            aria-label="Primary Modules"
            className={`order-3 lg:order-2 w-full lg:w-auto flex items-center gap-1 p-1 rounded-xl border overflow-x-auto ${ui.subCard}`}
          >
            {[
              { id: 'overview', label: '01. Overview & Live Pulse' },
              { id: 'simulator', label: '02. Runway Simulator' },
              { id: 'treasury', label: '03. Treasury & Cards' },
              { id: 'cohorts', label: '04. Revenue & Cohorts' },
            ].map((nav) => {
              const active = activeTab === nav.id;
              return (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => setActiveTab(nav.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                    active
                      ? 'bg-emerald-500 text-slate-950 shadow-xs'
                      : `${ui.muted} ${ui.hover}`
                  }`}
                >
                  {nav.label}
                </button>
              );
            })}
          </nav>

          {/* Top Bar Actions: Simulate Payment Spike, Theme Toggle & Guide */}
          <div className="order-2 lg:order-3 flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => triggerPaymentSpike(3)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold shadow-sm shadow-emerald-500/25 transition-all active:scale-[0.99]"
            >
              <Zap className="w-3.5 h-3.5 fill-current" />
              <span>Simulate Payment Spike</span>
            </button>

            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              aria-label="Toggle Daylight or Obsidian Dark Mode"
              title={
                isDark
                  ? 'Switch to Executive Daylight Mode'
                  : 'Switch to Obsidian Dark Mode'
              }
              className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border text-xs font-medium transition-colors ${ui.subCard} ${ui.hover}`}
            >
              {isDark ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden sm:inline">Daylight</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-indigo-600" />
                  <span className="hidden sm:inline">Obsidian</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              aria-label="Open VaultPulse Guide"
              className={`inline-flex items-center gap-1 px-2.5 py-2 rounded-lg border text-xs font-medium transition-colors ${ui.subCard} ${ui.hover}`}
            >
              <HelpCircle className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">Guide</span>
            </button>
          </div>
        </div>
      </header>

      {/* FLOATING FEEDBACK BANNER (NO ALERT/CONFIRM MODALS) */}
      {toastBanner && (
        <div className="fixed bottom-5 right-5 z-50 max-w-md px-4 py-3 rounded-xl border border-emerald-500/40 bg-[#0C111D]/95 text-slate-100 shadow-2xl backdrop-blur-md flex items-center gap-2.5 text-xs">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping shrink-0" />
          <span className="font-medium leading-snug">{toastBanner.message}</span>
        </div>
      )}

      {/* MAIN WIDE CONTENT STAGE */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* TOP 4 EXECUTIVE KPI METRIC CARDS */}
        <section
          aria-label="Executive Financial KPIs"
          className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
        >
          {/* KPI 1: Total Treasury Liquidity */}
          <div
            className={`rounded-2xl border p-5 transition-all ${ui.card} ${
              spikePulse ? 'ring-2 ring-emerald-400/60' : ''
            }`}
          >
            <div className="flex items-center justify-between">
              <span className={`text-xs font-medium ${ui.muted}`}>
                Total Treasury Liquidity
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-cyan-500/15 text-cyan-400 border border-cyan-500/25">
                {runwayModel.effectiveApy}% APY Yield
              </span>
            </div>
            <div className="mt-2.5 flex items-end justify-between gap-2">
              <div>
                <p className="text-2xl font-bold tracking-tight font-mono">
                  {formatUSD(liquidity, 2)}
                </p>
                <div className="mt-1.5 flex items-center gap-1.5 text-xs">
                  <span className="inline-flex items-center gap-0.5 font-semibold text-emerald-400">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                    +8.4% MoM
                  </span>
                  <span className={ui.muted}>• Sovereign T-Bill + Ops</span>
                </div>
              </div>
              <svg
                viewBox="0 0 110 34"
                className="w-24 h-8 shrink-0 overflow-visible"
              >
                <path d={liquiditySpark.area} fill="rgba(56, 189, 248, 0.14)" />
                <path
                  d={liquiditySpark.line}
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>

          {/* KPI 2: Net Monthly Recurring Revenue (MRR) */}
          <div
            className={`rounded-2xl border p-5 transition-all ${ui.card} ${
              spikePulse ? 'ring-2 ring-emerald-400/60' : ''
            }`}
          >
            <div className="flex items-center justify-between">
              <span className={`text-xs font-medium ${ui.muted}`}>
                Net Monthly Recurring Revenue
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                {formatCompactUSD(mrr * 12)} ARR
              </span>
            </div>
            <div className="mt-2.5 flex items-end justify-between gap-2">
              <div>
                <p className="text-2xl font-bold tracking-tight font-mono">
                  {formatUSD(mrr)}
                </p>
                <div className="mt-1.5 flex items-center gap-1.5 text-xs">
                  <span className="inline-flex items-center gap-0.5 font-semibold text-emerald-400">
                    <TrendingUp className="w-3.5 h-3.5" />
                    +14.2% MoM
                  </span>
                  <span className={ui.muted}>• 119% Net Retention</span>
                </div>
              </div>
              <svg
                viewBox="0 0 110 34"
                className="w-24 h-8 shrink-0 overflow-visible"
              >
                <path d={mrrSpark.area} fill="rgba(16, 185, 129, 0.16)" />
                <path
                  d={mrrSpark.line}
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>

          {/* KPI 3: Net Monthly Burn */}
          <div className={`rounded-2xl border p-5 ${ui.card}`}>
            <div className="flex items-center justify-between">
              <span className={`text-xs font-medium ${ui.muted}`}>
                Net Monthly Burn
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                -6.1% optimized
              </span>
            </div>
            <div className="mt-2.5 flex items-end justify-between gap-2">
              <div>
                <p className="text-2xl font-bold tracking-tight font-mono">
                  {runwayModel.netMonthlyBurn <= 0
                    ? `+$${Math.abs(runwayModel.netMonthlyBurn).toLocaleString()}/mo`
                    : formatUSD(runwayModel.netMonthlyBurn)}
                </p>
                <div className="mt-1.5 flex items-center gap-1.5 text-xs">
                  {runwayModel.netMonthlyBurn <= 0 ? (
                    <span className="inline-flex items-center gap-0.5 font-semibold text-emerald-400">
                      <ArrowUpRight className="w-3.5 h-3.5" />
                      Cash Flow Positive
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-0.5 font-semibold text-cyan-400">
                      <ArrowDownRight className="w-3.5 h-3.5" />
                      Net of T-Bill Yield
                    </span>
                  )}
                  <span className={ui.muted}>• Live Simulator Linked</span>
                </div>
              </div>
              <svg
                viewBox="0 0 110 34"
                className="w-24 h-8 shrink-0 overflow-visible"
              >
                <path d={burnSpark.area} fill="rgba(245, 158, 11, 0.14)" />
                <path
                  d={burnSpark.line}
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>

          {/* KPI 4: Projected Cash Runway (Live-Linked to Simulator) */}
          <div className={`rounded-2xl border p-5 ${ui.card}`}>
            <div className="flex items-center justify-between">
              <span className={`text-xs font-medium ${ui.muted}`}>
                Projected Cash Runway
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-500/15 text-indigo-400 border border-indigo-500/30">
                {runwayModel.breakEvenMonth
                  ? `Break-Even M${runwayModel.breakEvenMonth}`
                  : 'Scenario Model'}
              </span>
            </div>
            <div className="mt-2.5 flex items-end justify-between gap-2">
              <div>
                <p className="text-2xl font-bold tracking-tight font-mono text-emerald-400">
                  {runwayModel.isProfitable
                    ? 'Profitable / Infinite'
                    : `${runwayModel.rawRunwayMonths} Months`}
                </p>
                <div className="mt-1.5 flex items-center gap-1.5 text-xs">
                  <span className="font-semibold text-indigo-400">
                    {simSettings.mrrGrowthRate}% MoM Growth
                  </span>
                  <span className={ui.muted}>
                    • {simSettings.plannedHires} planned hires
                  </span>
                </div>
              </div>
              <svg
                viewBox="0 0 110 34"
                className="w-24 h-8 shrink-0 overflow-visible"
              >
                <path d={runwaySpark.area} fill="rgba(129, 140, 248, 0.16)" />
                <path
                  d={runwaySpark.line}
                  fill="none"
                  stroke="#818CF8"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        </section>

        {/* ====================================================================
            MODULE 1: EXECUTIVE OVERVIEW & LIVE GLOBAL PAYMENT STREAM
           ==================================================================== */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Interactive Cash Inflow vs. Outflow Area Chart (SVG with Hover Crosshair) */}
            <section className={`rounded-2xl border p-5 sm:p-6 ${ui.card}`}>
              <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base sm:text-lg font-bold tracking-tight">
                      Cash Inflow vs. Operating Outflow
                    </h2>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/15 text-emerald-400">
                      Real-Time Ledger Sync
                    </span>
                  </div>
                  <p className={`text-xs mt-0.5 ${ui.muted}`}>
                    Hover across any period to inspect exact SaaS revenue inflows, operating burn, net cashflow, and ending treasury balance
                  </p>
                </div>

                {/* Legend + Timeframe Switcher (`3M`, `6M`, `12M`, `24M Forecast`) */}
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-4 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                      Revenue Inflow
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <span className="w-2.5 h-2.5 rounded-full bg-sky-400" />
                      Operating Burn
                    </span>
                  </div>

                  <div className={`flex items-center p-1 rounded-lg border ${ui.subCard}`}>
                    {[
                      { id: '3M', label: '3M' },
                      { id: '6M', label: '6M' },
                      { id: '12M', label: '12M' },
                      { id: '24M', label: '24M Forecast' },
                    ].map((tf) => (
                      <button
                        key={tf.id}
                        type="button"
                        onClick={() => {
                          setTimeframe(tf.id);
                          setHoverCashIdx(null);
                        }}
                        className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                          timeframe === tf.id
                            ? 'bg-emerald-500 text-slate-950'
                            : `${ui.muted} ${ui.hover}`
                        }`}
                      >
                        {tf.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Responsive SVG Area Chart with Crosshair & Floating Tooltip */}
              {(() => {
                const W = 960;
                const H = 285;
                const padL = 62;
                const padR = 24;
                const padT = 22;
                const padB = 34;
                const plotW = W - padL - padR;
                const plotH = H - padT - padB;

                const allVals = cashflowSeries.flatMap((d) => [d.inflow, d.outflow]);
                const maxVal = Math.max(480000, ...allVals) * 1.08;
                const minVal = 0;

                const getX = (idx) =>
                  padL +
                  (idx / Math.max(1, cashflowSeries.length - 1)) * plotW;
                const getY = (val) =>
                  padT + plotH - ((val - minVal) / (maxVal - minVal)) * plotH;

                const inflowPts = cashflowSeries.map((d, i) => ({
                  x: getX(i),
                  y: getY(d.inflow),
                }));
                const outflowPts = cashflowSeries.map((d, i) => ({
                  x: getX(i),
                  y: getY(d.outflow),
                }));

                const inflowLine = `M ${inflowPts
                  .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
                  .join(' L ')}`;
                const inflowArea = `${inflowLine} L ${inflowPts[inflowPts.length - 1].x.toFixed(
                  1
                )},${padT + plotH} L ${inflowPts[0].x.toFixed(1)},${
                  padT + plotH
                } Z`;

                const outflowLine = `M ${outflowPts
                  .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
                  .join(' L ')}`;
                const outflowArea = `${outflowLine} L ${outflowPts[outflowPts.length - 1].x.toFixed(
                  1
                )},${padT + plotH} L ${outflowPts[0].x.toFixed(1)},${
                  padT + plotH
                } Z`;

                const activeIdx =
                  hoverCashIdx !== null && hoverCashIdx < cashflowSeries.length
                    ? hoverCashIdx
                    : cashflowSeries.length - 1;
                const activeDatum = cashflowSeries[activeIdx];
                const activeX = getX(activeIdx);
                const netCf = activeDatum.inflow - activeDatum.outflow;

                const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) =>
                  Math.round(minVal + t * (maxVal - minVal))
                );

                return (
                  <div className="relative w-full">
                    {/* Live Hover Summary Strip */}
                    <div
                      className={`mb-3 px-3.5 py-2.5 rounded-xl border flex flex-wrap items-center justify-between gap-3 text-xs ${ui.subCard}`}
                    >
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="font-bold">{activeDatum.month}</span>
                        <span className={ui.muted}>• Hover chart to scrub</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-4 font-mono">
                        <span>
                          <span className={ui.muted}>Revenue: </span>
                          <strong className="text-emerald-400">
                            {formatUSD(activeDatum.inflow)}
                          </strong>
                        </span>
                        <span>
                          <span className={ui.muted}>Operating Burn: </span>
                          <strong className="text-sky-400">
                            {formatUSD(activeDatum.outflow)}
                          </strong>
                        </span>
                        <span>
                          <span className={ui.muted}>Net Cashflow: </span>
                          <strong
                            className={
                              netCf >= 0 ? 'text-emerald-400' : 'text-amber-400'
                            }
                          >
                            {netCf >= 0
                              ? `+${formatUSD(netCf)}`
                              : `-${formatUSD(Math.abs(netCf))}`}
                          </strong>
                        </span>
                        <span>
                          <span className={ui.muted}>Ending Balance: </span>
                          <strong className="text-indigo-400">
                            {formatUSD(activeDatum.balance)}
                          </strong>
                        </span>
                      </div>
                    </div>

                    <svg
                      viewBox={`0 0 ${W} ${H}`}
                      className="w-full h-64 sm:h-72 overflow-visible select-none"
                      onMouseLeave={() => setHoverCashIdx(null)}
                    >
                      <defs>
                        <linearGradient
                          id="vp-inflow-grad"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#10B981"
                            stopOpacity="0.28"
                          />
                          <stop
                            offset="100%"
                            stopColor="#10B981"
                            stopOpacity="0.01"
                          />
                        </linearGradient>
                        <linearGradient
                          id="vp-outflow-grad"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#38BDF8"
                            stopOpacity="0.22"
                          />
                          <stop
                            offset="100%"
                            stopColor="#38BDF8"
                            stopOpacity="0.01"
                          />
                        </linearGradient>
                      </defs>

                      {/* Horizontal Gridlines & Y-Axis Labels */}
                      {yTicks.map((tick) => {
                        const y = getY(tick);
                        return (
                          <g key={tick}>
                            <line
                              x1={padL}
                              y1={y}
                              x2={W - padR}
                              y2={y}
                              stroke={ui.gridStroke}
                              strokeDasharray="4 4"
                            />
                            <text
                              x={padL - 10}
                              y={y + 4}
                              textAnchor="end"
                              fill={isDark ? '#94A3B8' : '#64748B'}
                              fontSize="11"
                              fontFamily="monospace"
                            >
                              {formatCompactUSD(tick)}
                            </text>
                          </g>
                        );
                      })}

                      {/* Area Fills & Crisp Strokes */}
                      <path d={outflowArea} fill="url(#vp-outflow-grad)" />
                      <path d={inflowArea} fill="url(#vp-inflow-grad)" />

                      <path
                        d={outflowLine}
                        fill="none"
                        stroke="#38BDF8"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d={inflowLine}
                        fill="none"
                        stroke="#10B981"
                        strokeWidth="2.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />

                      {/* Vertical Hover Crosshair & Active Point Markers */}
                      <line
                        x1={activeX}
                        y1={padT}
                        x2={activeX}
                        y2={padT + plotH}
                        stroke="#818CF8"
                        strokeWidth="1.5"
                        strokeDasharray="4 4"
                      />
                      <circle
                        cx={activeX}
                        cy={getY(activeDatum.outflow)}
                        r="5.5"
                        fill="#38BDF8"
                        stroke={isDark ? '#06090F' : '#FFFFFF'}
                        strokeWidth="2"
                      />
                      <circle
                        cx={activeX}
                        cy={getY(activeDatum.inflow)}
                        r="6"
                        fill="#10B981"
                        stroke={isDark ? '#06090F' : '#FFFFFF'}
                        strokeWidth="2"
                      />

                      {/* X-Axis Labels & Invisible Hover Hit Columns */}
                      {cashflowSeries.map((d, idx) => {
                        const x = getX(idx);
                        const step = cashflowSeries.length > 14 ? 2 : 1;
                        const colW = plotW / Math.max(1, cashflowSeries.length);
                        return (
                          <g key={d.month}>
                            {idx % step === 0 && (
                              <text
                                x={x}
                                y={H - 8}
                                textAnchor="middle"
                                fill={
                                  idx === activeIdx
                                    ? '#10B981'
                                    : isDark
                                    ? '#94A3B8'
                                    : '#64748B'
                                }
                                fontSize="11"
                                fontWeight={idx === activeIdx ? '700' : '500'}
                              >
                                {d.month}
                              </text>
                            )}
                            <rect
                              x={x - colW / 2}
                              y={padT}
                              width={colW}
                              height={plotH}
                              fill="transparent"
                              className="cursor-crosshair"
                              onMouseEnter={() => setHoverCashIdx(idx)}
                            />
                          </g>
                        );
                      })}
                    </svg>
                  </div>
                );
              })()}
            </section>

            {/* Live Global Transaction & AI Risk Stream */}
            <section className={`rounded-2xl border p-5 sm:p-6 ${ui.card}`}>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base sm:text-lg font-bold tracking-tight">
                      Live Global Transaction &amp; AI Risk Stream
                    </h2>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-cyan-500/15 text-cyan-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                      5 Currencies Active
                    </span>
                  </div>
                  <p className={`text-xs mt-0.5 ${ui.muted}`}>
                    Click any settlement row to inspect Stripe-grade payment telemetry, AI fraud score, and instant actions
                  </p>
                </div>

                {/* Auto-Stream Live & Simulate Spike Controls */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAutoStream((s) => !s)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                      autoStream
                        ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-300'
                        : `${ui.subCard} ${ui.hover}`
                    }`}
                  >
                    {autoStream ? (
                      <>
                        <Pause className="w-3.5 h-3.5" />
                        <span>Auto-Stream Live: ON</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Auto-Stream Live</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => triggerPaymentSpike(3)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${ui.subCard} ${ui.hover} text-emerald-400`}
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>+3 Burst Payments</span>
                  </button>
                </div>
              </div>

              {/* Filter Pills & Search */}
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { id: 'all', label: `All (${transactions.length})` },
                    { id: 'settled', label: 'Settled Inflows' },
                    { id: 'yield', label: 'Treasury & FX' },
                    { id: 'risk', label: 'Flagged / AI Risk' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setTxFilter(f.id)}
                      className={`px-3 py-1 rounded-lg text-xs font-medium border transition-colors ${
                        txFilter === f.id
                          ? 'bg-indigo-500/20 border-indigo-400/50 text-indigo-300'
                          : `${ui.subCard} ${ui.muted} ${ui.hover}`
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="relative w-full sm:w-64">
                  <Search
                    className={`w-3.5 h-3.5 absolute left-3 top-2.5 ${ui.muted}`}
                  />
                  <input
                    type="text"
                    value={txSearch}
                    onChange={(e) => setTxSearch(e.target.value)}
                    placeholder="Search counterparty, currency, rail..."
                    className={`w-full pl-8 pr-3 py-1.5 rounded-lg border text-xs focus:outline-none focus:border-emerald-500 ${ui.input}`}
                  />
                </div>
              </div>

              {/* Responsive Transaction Ledger Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className={`border-b text-[11px] uppercase tracking-wider ${ui.divider} ${ui.muted}`}>
                      <th className="py-2.5 pr-4 font-semibold">Counterparty &amp; ID</th>
                      <th className="py-2.5 px-3 font-semibold">Payment Rail</th>
                      <th className="py-2.5 px-3 font-semibold">Native Amount</th>
                      <th className="py-2.5 px-3 font-semibold">USD Equivalent</th>
                      <th className="py-2.5 px-3 font-semibold">AI Risk Score</th>
                      <th className="py-2.5 px-3 font-semibold">Status</th>
                      <th className="py-2.5 pl-3 text-right font-semibold">Time</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y text-xs ${ui.divider}`}>
                    {filteredTransactions.map((tx) => {
                      const isHighRisk = tx.riskScore >= 70;
                      const isMedRisk = tx.riskScore >= 30 && tx.riskScore < 70;
                      return (
                        <tr
                          key={tx.id}
                          onClick={() => setSelectedTxId(tx.id)}
                          className={`cursor-pointer transition-colors ${ui.hover} ${
                            tx.isNew ? 'bg-emerald-500/5' : ''
                          }`}
                        >
                          <td className="py-3 pr-4">
                            <div className="flex items-center gap-2.5">
                              <div
                                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                                  tx.direction === 'in'
                                    ? 'bg-emerald-500/15 text-emerald-400'
                                    : isHighRisk
                                    ? 'bg-amber-500/15 text-amber-400'
                                    : 'bg-sky-500/15 text-sky-400'
                                }`}
                              >
                                {tx.direction === 'in' ? (
                                  <ArrowUpRight className="w-4 h-4" />
                                ) : (
                                  <ArrowDownRight className="w-4 h-4" />
                                )}
                              </div>
                              <div>
                                <p className="font-semibold leading-snug">
                                  {tx.counterparty}
                                </p>
                                <p className={`text-[11px] font-mono ${ui.muted}`}>
                                  {tx.id} • {tx.location}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            <span className={`px-2 py-0.5 rounded-md border text-[11px] ${ui.subCard}`}>
                              {tx.rail}
                            </span>
                          </td>
                          <td className="py-3 px-3 font-mono whitespace-nowrap">
                            {formatNativeCurrency(tx.nativeAmount, tx.currency)}{' '}
                            <span className={`text-[10px] ${ui.muted}`}>
                              {tx.currency}
                            </span>
                          </td>
                          <td
                            className={`py-3 px-3 font-mono font-bold whitespace-nowrap ${
                              tx.direction === 'in'
                                ? 'text-emerald-400'
                                : isDark
                                ? 'text-slate-200'
                                : 'text-slate-800'
                            }`}
                          >
                            {tx.direction === 'in' ? '+' : '-'}
                            {formatUSD(tx.usdAmount)}
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold ${
                                isHighRisk
                                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                                  : isMedRisk
                                  ? 'bg-indigo-500/15 text-indigo-300'
                                  : 'bg-emerald-500/15 text-emerald-400'
                              }`}
                            >
                              {isHighRisk ? (
                                <ShieldAlert className="w-3 h-3" />
                              ) : (
                                <ShieldCheck className="w-3 h-3" />
                              )}
                              {tx.riskScore}/100
                            </span>
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                                tx.status === 'Settled'
                                  ? 'bg-emerald-500/15 text-emerald-400'
                                  : tx.status === 'Blocked'
                                  ? 'bg-amber-500/20 text-amber-300'
                                  : 'bg-slate-500/20 text-slate-300'
                              }`}
                            >
                              {tx.status}
                            </span>
                          </td>
                          <td className={`py-3 pl-3 text-right whitespace-nowrap ${ui.muted}`}>
                            <div className="inline-flex items-center gap-1">
                              <span>{tx.timestamp}</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {/* ====================================================================
            MODULE 2: INTERACTIVE "WHAT-IF" RUNWAY & SCENARIO SIMULATOR
           ==================================================================== */}
        {activeTab === 'simulator' && (
          <div className="space-y-6">
            <section className={`rounded-2xl border p-5 sm:p-6 ${ui.card}`}>
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-800/40">
                <div>
                  <h2 className="text-base sm:text-lg font-bold tracking-tight">
                    Interactive &ldquo;What-If&rdquo; Runway &amp; Profitability Simulator
                  </h2>
                  <p className={`text-xs mt-0.5 ${ui.muted}`}>
                    Model hiring velocity, AI GPU compute budgets, MRR compounding, and sovereign T-Bill yield over a 24-month horizon
                  </p>
                </div>

                {/* 3 One-Click Scenario Presets */}
                <div className="flex flex-wrap items-center gap-2">
                  {SCENARIO_PRESETS.map((preset) => {
                    const isMatch =
                      simSettings.mrrGrowthRate === preset.mrrGrowthRate &&
                      simSettings.computeSpend === preset.computeSpend &&
                      simSettings.plannedHires === preset.plannedHires;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setSimSettings({
                            mrrGrowthRate: preset.mrrGrowthRate,
                            computeSpend: preset.computeSpend,
                            plannedHires: preset.plannedHires,
                            tbillAllocation: preset.tbillAllocation,
                          });
                          showToast(`Applied "${preset.label}" scenario preset.`, 'cyan');
                        }}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all ${
                          isMatch
                            ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                            : `${ui.subCard} ${ui.hover}`
                        }`}
                      >
                        {preset.label}{' '}
                        <span className="opacity-75 text-[10px]">
                          ({preset.badge})
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4 Interactive Modeling Sliders + 24-Month Multi-Curve SVG Chart */}
              <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left 4 Sliders */}
                <div className="lg:col-span-5 space-y-5">
                  {/* Slider 1: Monthly MRR Growth Rate */}
                  <div className={`p-4 rounded-xl border ${ui.subCard}`}>
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="font-semibold">Monthly MRR Growth Rate</span>
                      <span className="font-mono font-bold text-emerald-400 text-sm">
                        {simSettings.mrrGrowthRate}% / mo
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="25"
                      step="1"
                      value={simSettings.mrrGrowthRate}
                      onChange={(e) =>
                        setSimSettings((s) => ({
                          ...s,
                          mrrGrowthRate: Number(e.target.value),
                        }))
                      }
                      className="w-full accent-emerald-500 cursor-pointer"
                    />
                    <div className={`flex justify-between text-[10px] font-mono mt-1 ${ui.muted}`}>
                      <span>0% Flat</span>
                      <span>12% Benchmark</span>
                      <span>25% Hyper-Growth</span>
                    </div>
                  </div>

                  {/* Slider 2: Engineering & AI Compute Spend */}
                  <div className={`p-4 rounded-xl border ${ui.subCard}`}>
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="font-semibold">
                        Engineering &amp; AI Compute Spend
                      </span>
                      <span className="font-mono font-bold text-sky-400 text-sm">
                        {formatUSD(simSettings.computeSpend)} / mo
                      </span>
                    </div>
                    <input
                      type="range"
                      min="40000"
                      max="250000"
                      step="5000"
                      value={simSettings.computeSpend}
                      onChange={(e) =>
                        setSimSettings((s) => ({
                          ...s,
                          computeSpend: Number(e.target.value),
                        }))
                      }
                      className="w-full accent-sky-400 cursor-pointer"
                    />
                    <div className={`flex justify-between text-[10px] font-mono mt-1 ${ui.muted}`}>
                      <span>$40k Lean</span>
                      <span>$110k Base</span>
                      <span>$250k GPU Cluster</span>
                    </div>
                  </div>

                  {/* Slider 3: Planned New Hires */}
                  <div className={`p-4 rounded-xl border ${ui.subCard}`}>
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="font-semibold">Planned New Hires</span>
                      <span className="font-mono font-bold text-indigo-400 text-sm">
                        {simSettings.plannedHires} engineers (
                        {formatCompactUSD(simSettings.plannedHires * 14500)}/mo)
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="20"
                      step="1"
                      value={simSettings.plannedHires}
                      onChange={(e) =>
                        setSimSettings((s) => ({
                          ...s,
                          plannedHires: Number(e.target.value),
                        }))
                      }
                      className="w-full accent-indigo-500 cursor-pointer"
                    />
                    <div className={`flex justify-between text-[10px] font-mono mt-1 ${ui.muted}`}>
                      <span>0 Freeze</span>
                      <span>8 Team Expansion</span>
                      <span>20 Scale-Up</span>
                    </div>
                  </div>

                  {/* Slider 4: Treasury T-Bill Yield Allocation */}
                  <div className={`p-4 rounded-xl border ${ui.subCard}`}>
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="font-semibold">
                        Treasury T-Bill Yield Allocation
                      </span>
                      <span className="font-mono font-bold text-amber-400 text-sm">
                        {simSettings.tbillAllocation}% ({formatUSD(runwayModel.annualizedYield)}/yr)
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="5"
                      value={simSettings.tbillAllocation}
                      onChange={(e) =>
                        setSimSettings((s) => ({
                          ...s,
                          tbillAllocation: Number(e.target.value),
                        }))
                      }
                      className="w-full accent-amber-400 cursor-pointer"
                    />
                    <div className={`flex justify-between text-[10px] font-mono mt-1 ${ui.muted}`}>
                      <span>0% Liquid Ops</span>
                      <span>50% Balanced</span>
                      <span>100% 5.18% APY</span>
                    </div>
                  </div>
                </div>

                {/* Right 24-Month Multi-Curve SVG Projection Chart */}
                <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
                  {/* 3 Scenario Output Badges */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className={`p-3.5 rounded-xl border ${ui.subCard}`}>
                      <p className={`text-[11px] ${ui.muted}`}>24-Month Ending Cash</p>
                      <p
                        className={`text-lg font-bold font-mono mt-0.5 ${
                          runwayModel.endingCash24M >= 0
                            ? 'text-sky-400'
                            : 'text-amber-400'
                        }`}
                      >
                        {formatCompactUSD(runwayModel.endingCash24M)}
                      </p>
                    </div>
                    <div className={`p-3.5 rounded-xl border ${ui.subCard}`}>
                      <p className={`text-[11px] ${ui.muted}`}>
                        Break-Even Profitability
                      </p>
                      <p className="text-lg font-bold font-mono mt-0.5 text-emerald-400">
                        {runwayModel.breakEvenMonth
                          ? `Month ${runwayModel.breakEvenMonth}`
                          : 'Beyond M24'}
                      </p>
                    </div>
                    <div className={`p-3.5 rounded-xl border ${ui.subCard}`}>
                      <p className={`text-[11px] ${ui.muted}`}>
                        Annualized Yield Cushion
                      </p>
                      <p className="text-lg font-bold font-mono mt-0.5 text-indigo-400">
                        +{formatUSD(runwayModel.annualizedYield)}
                      </p>
                    </div>
                  </div>

                  {/* 24-Month SVG Projection Graph */}
                  {(() => {
                    const pts = runwayModel.points;
                    const W = 720;
                    const H = 310;
                    const padL = 62;
                    const padR = 22;
                    const padT = 26;
                    const padB = 34;
                    const plotW = W - padL - padR;
                    const plotH = H - padT - padB;

                    const cashValues = pts.map((p) => p.cash);
                    const maxCash = Math.max(liquidity * 1.15, ...cashValues) * 1.05;
                    const minCash = Math.min(0, ...cashValues) * 1.05;
                    const span = Math.max(100000, maxCash - minCash);

                    const getX = (idx) =>
                      padL + (idx / Math.max(1, pts.length - 1)) * plotW;
                    const getY = (val) =>
                      padT + plotH - ((val - minCash) / span) * plotH;

                    const zeroY = getY(0);
                    const cashCoords = pts.map((p, i) => ({
                      x: getX(i),
                      y: getY(p.cash),
                    }));
                    const cashLine = `M ${cashCoords
                      .map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`)
                      .join(' L ')}`;
                    const cashArea = `${cashLine} L ${cashCoords[
                      cashCoords.length - 1
                    ].x.toFixed(1)},${zeroY.toFixed(1)} L ${cashCoords[0].x.toFixed(
                      1
                    )},${zeroY.toFixed(1)} Z`;

                    const activeIdx =
                      hoverSimIdx !== null && hoverSimIdx < pts.length
                        ? hoverSimIdx
                        : Math.min(11, pts.length - 1);
                    const activePt = pts[activeIdx];
                    const activeX = getX(activeIdx);

                    return (
                      <div className={`p-4 rounded-xl border flex-1 flex flex-col justify-between ${ui.subCard}`}>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
                          <span className="font-bold">
                            24-Month Cash Trajectory ({activePt.label}):{' '}
                            <span className="font-mono text-sky-400">
                              {formatUSD(activePt.cash)}
                            </span>
                          </span>
                          <span className="font-mono text-[11px]">
                            MRR: <strong className="text-emerald-400">{formatUSD(activePt.mrr)}</strong> • Net:{' '}
                            <strong
                              className={
                                activePt.netCashflow >= 0
                                  ? 'text-emerald-400'
                                  : 'text-amber-400'
                              }
                            >
                              {activePt.netCashflow >= 0
                                ? `+${formatUSD(activePt.netCashflow)}`
                                : `-${formatUSD(Math.abs(activePt.netCashflow))}`}
                            </strong>
                          </span>
                        </div>

                        <svg
                          viewBox={`0 0 ${W} ${H}`}
                          className="w-full h-64 overflow-visible select-none"
                          onMouseLeave={() => setHoverSimIdx(null)}
                        >
                          <defs>
                            <linearGradient
                              id="vp-sim-grad"
                              x1="0"
                              y1="0"
                              x2="0"
                              y2="1"
                            >
                              <stop
                                offset="0%"
                                stopColor="#38BDF8"
                                stopOpacity="0.28"
                              />
                              <stop
                                offset="100%"
                                stopColor="#38BDF8"
                                stopOpacity="0.02"
                              />
                            </linearGradient>
                          </defs>

                          {/* Zero-Cash Threshold Line */}
                          <line
                            x1={padL}
                            y1={zeroY}
                            x2={W - padR}
                            y2={zeroY}
                            stroke="#F59E0B"
                            strokeWidth="1.5"
                            strokeDasharray="6 4"
                          />
                          <text
                            x={padL - 8}
                            y={zeroY + 4}
                            textAnchor="end"
                            fill="#F59E0B"
                            fontSize="11"
                            fontFamily="monospace"
                          >
                            $0 Floor
                          </text>

                          {/* Top Reference Line */}
                          <line
                            x1={padL}
                            y1={padT}
                            x2={W - padR}
                            y2={padT}
                            stroke={ui.gridStroke}
                            strokeDasharray="4 4"
                          />
                          <text
                            x={padL - 8}
                            y={padT + 4}
                            textAnchor="end"
                            fill={isDark ? '#94A3B8' : '#64748B'}
                            fontSize="11"
                            fontFamily="monospace"
                          >
                            {formatCompactUSD(maxCash)}
                          </text>

                          {/* Cash Area & Line */}
                          <path d={cashArea} fill="url(#vp-sim-grad)" />
                          <path
                            d={cashLine}
                            fill="none"
                            stroke="#38BDF8"
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />

                          {/* Break-Even Profitability Milestone Marker */}
                          {runwayModel.breakEvenMonth &&
                            runwayModel.breakEvenMonth <= 24 && (() => {
                              const beIdx = runwayModel.breakEvenMonth - 1;
                              const beX = getX(beIdx);
                              const beY = getY(pts[beIdx].cash);
                              return (
                                <g>
                                  <line
                                    x1={beX}
                                    y1={padT}
                                    x2={beX}
                                    y2={padT + plotH}
                                    stroke="#10B981"
                                    strokeWidth="1.5"
                                    strokeDasharray="3 3"
                                  />
                                  <circle
                                    cx={beX}
                                    cy={beY}
                                    r="6"
                                    fill="#10B981"
                                    stroke="#06090F"
                                    strokeWidth="2"
                                  />
                                  <text
                                    x={Math.min(W - 95, Math.max(padL + 10, beX + 8))}
                                    y={padT + 14}
                                    fill="#10B981"
                                    fontSize="11"
                                    fontWeight="700"
                                  >
                                    Break-Even (M{runwayModel.breakEvenMonth})
                                  </text>
                                </g>
                              );
                            })()}

                          {/* Interactive Hover Crosshair */}
                          <line
                            x1={activeX}
                            y1={padT}
                            x2={activeX}
                            y2={padT + plotH}
                            stroke="#818CF8"
                            strokeWidth="1.5"
                            strokeDasharray="4 4"
                          />
                          <circle
                            cx={activeX}
                            cy={getY(activePt.cash)}
                            r="6"
                            fill="#38BDF8"
                            stroke="#FFFFFF"
                            strokeWidth="2"
                          />

                          {/* X-Axis Month Ticks */}
                          {pts.map((p, idx) => {
                            const x = getX(idx);
                            const colW = plotW / pts.length;
                            return (
                              <g key={p.label}>
                                {idx % 3 === 0 && (
                                  <text
                                    x={x}
                                    y={H - 8}
                                    textAnchor="middle"
                                    fill={isDark ? '#94A3B8' : '#64748B'}
                                    fontSize="11"
                                    fontFamily="monospace"
                                  >
                                    {p.label}
                                  </text>
                                )}
                                <rect
                                  x={x - colW / 2}
                                  y={padT}
                                  width={colW}
                                  height={plotH}
                                  fill="transparent"
                                  className="cursor-crosshair"
                                  onMouseEnter={() => setHoverSimIdx(idx)}
                                />
                              </g>
                            );
                          })}
                        </svg>
                      </div>
                    );
                  })()}
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ====================================================================
            MODULE 3: MULTI-CURRENCY TREASURY VAULTS & VIRTUAL CORPORATE CARDS
           ==================================================================== */}
        {activeTab === 'treasury' && (
          <div className="space-y-6">
            {/* Multi-Currency Liquidity Vaults + Instant FX Sweep Converter */}
            <section className={`rounded-2xl border p-5 sm:p-6 ${ui.card}`}>
              <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
                <div>
                  <h2 className="text-base sm:text-lg font-bold tracking-tight">
                    Multi-Currency Treasury Vaults &amp; Sovereign Yield
                  </h2>
                  <p className={`text-xs mt-0.5 ${ui.muted}`}>
                    Real-time global liquidity across USD, EUR, GBP, and INR accounts with 0 bps inter-vault FX sweeps
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  <Globe className="w-3.5 h-3.5" />
                  Global Custody Mesh • FDIC + SIPC Insured
                </span>
              </div>

              {/* 5 Currency Vault Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 mb-6">
                {vaults.map((v) => {
                  const usdEq = v.balance * (FX_TO_USD[v.currency] || 1);
                  return (
                    <div
                      key={v.id}
                      className={`p-4 rounded-xl border flex flex-col justify-between ${ui.subCard}`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">
                            {v.currency}
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-400">
                            {v.apy}
                          </span>
                        </div>
                        <p className="text-xs font-semibold mt-1.5 truncate">
                          {v.name}
                        </p>
                        <p className={`text-[11px] truncate ${ui.muted}`}>
                          {v.institution}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-700/30">
                        <p className="text-base font-bold font-mono">
                          {formatNativeCurrency(v.balance, v.currency)}
                        </p>
                        <p className={`text-[11px] font-mono mt-0.5 ${ui.muted}`}>
                          ≈ {formatUSD(usdEq)} USD
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Working Instant FX Transfer & Treasury Sweep Widget */}
              <form
                onSubmit={handleExecuteFxSweep}
                className={`p-4 sm:p-5 rounded-xl border grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end ${ui.subCard}`}
              >
                <div className="md:col-span-3">
                  <label className={`block text-[11px] font-semibold mb-1 ${ui.muted}`}>
                    Source Treasury Vault
                  </label>
                  <select
                    value={fxFromId}
                    onChange={(e) => setFxFromId(e.target.value)}
                    className={`w-full px-3 py-2 rounded-lg border text-xs font-medium focus:outline-none focus:border-emerald-500 ${ui.input}`}
                  >
                    {vaults.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name} ({formatNativeCurrency(v.balance, v.currency)})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-3">
                  <label className={`block text-[11px] font-semibold mb-1 ${ui.muted}`}>
                    Destination Vault
                  </label>
                  <select
                    value={fxToId}
                    onChange={(e) => setFxToId(e.target.value)}
                    className={`w-full px-3 py-2 rounded-lg border text-xs font-medium focus:outline-none focus:border-emerald-500 ${ui.input}`}
                  >
                    {vaults.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name} ({v.apy})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-3">
                  <label className={`block text-[11px] font-semibold mb-1 ${ui.muted}`}>
                    Transfer Amount (Source Currency)
                  </label>
                  <input
                    type="number"
                    min="100"
                    step="100"
                    value={fxAmount}
                    onChange={(e) => setFxAmount(e.target.value)}
                    className={`w-full px-3 py-2 rounded-lg border text-xs font-mono focus:outline-none focus:border-emerald-500 ${ui.input}`}
                  />
                </div>

                <div className="md:col-span-3">
                  <button
                    type="submit"
                    disabled={fxFromId === fxToId || Number(fxAmount) <= 0}
                    className="w-full py-2 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Execute FX Sweep</span>
                  </button>
                </div>
              </form>
            </section>

            {/* Virtual Corporate Cards Manager */}
            <section className={`rounded-2xl border p-5 sm:p-6 ${ui.card}`}>
              <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
                <div>
                  <h2 className="text-base sm:text-lg font-bold tracking-tight">
                    Virtual Corporate Cards &amp; Autonomous Spend Controls
                  </h2>
                  <p className={`text-xs mt-0.5 ${ui.muted}`}>
                    Adjust monthly velocity limits or freeze/unfreeze vendor-locked cards in real time
                  </p>
                </div>
                <span className="text-xs font-mono text-cyan-400">
                  Total Monthly Card Spend:{' '}
                  <strong>
                    {formatUSD(cards.reduce((sum, c) => sum + c.spent, 0))}
                  </strong>
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                {cards.map((card) => {
                  const pct = Math.min(
                    100,
                    Math.round((card.spent / Math.max(1, card.limit)) * 100)
                  );
                  return (
                    <div
                      key={card.id}
                      className={`rounded-2xl border p-4 flex flex-col justify-between transition-all ${ui.subCard} ${
                        card.frozen ? 'opacity-75 ring-1 ring-amber-400/50' : ''
                      }`}
                    >
                      {/* Metallic Visual Virtual Card Face */}
                      <div
                        className={`rounded-xl p-4 text-white bg-gradient-to-br ${card.gradient} border border-white/10 shadow-lg relative overflow-hidden`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold tracking-wide">
                            {card.label}
                          </span>
                          <CreditCard className="w-4 h-4 text-cyan-300" />
                        </div>
                        <p className="font-mono text-sm tracking-widest mt-5 text-slate-200">
                          •••• •••• •••• {card.last4}
                        </p>
                        <div className="mt-4 flex items-center justify-between text-[10px] text-slate-300">
                          <span>{card.holder}</span>
                          <span className="uppercase font-semibold">
                            {card.frozen ? 'FROZEN' : card.network}
                          </span>
                        </div>
                      </div>

                      {/* Spend Velocity Progress Bar */}
                      <div className="mt-4 space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className={ui.muted}>Monthly Spend</span>
                          <span className="font-mono font-bold">
                            {formatUSD(card.spent)}{' '}
                            <span className={`font-normal ${ui.muted}`}>
                              / {formatUSD(card.limit)}
                            </span>
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-slate-700/40 overflow-hidden">
                          <div
                            style={{ width: `${pct}%` }}
                            className={`h-full rounded-full transition-all ${
                              pct >= 80
                                ? 'bg-amber-400'
                                : 'bg-gradient-to-r from-emerald-400 to-cyan-400'
                            }`}
                          />
                        </div>

                        {/* Editable Monthly Limit Stepper */}
                        <div className="pt-2 flex items-center justify-between gap-2">
                          <span className={`text-[11px] ${ui.muted}`}>
                            Limit:
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                updateCardLimit(card.id, card.limit - 5000)
                              }
                              className={`px-2 py-0.5 rounded border text-xs font-mono ${ui.card} ${ui.hover}`}
                            >
                              -$5k
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                updateCardLimit(card.id, card.limit + 5000)
                              }
                              className={`px-2 py-0.5 rounded border text-xs font-mono ${ui.card} ${ui.hover}`}
                            >
                              +$5k
                            </button>
                          </div>
                        </div>

                        {/* Freeze / Unfreeze Toggle */}
                        <button
                          type="button"
                          onClick={() => toggleCardFreeze(card.id)}
                          className={`mt-2 w-full py-2 px-3 rounded-lg border text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                            card.frozen
                              ? 'bg-amber-500/20 border-amber-400/50 text-amber-300 hover:bg-amber-500/30'
                              : `${ui.card} ${ui.hover} text-emerald-400`
                          }`}
                        >
                          {card.frozen ? (
                            <>
                              <Unlock className="w-3.5 h-3.5" />
                              <span>Unfreeze Card</span>
                            </>
                          ) : (
                            <>
                              <Lock className="w-3.5 h-3.5" />
                              <span>Freeze Card</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* ====================================================================
            MODULE 4: SAAS REVENUE & NET DOLLAR RETENTION COHORT HEATMAP
           ==================================================================== */}
        {activeTab === 'cohorts' && (
          <div className="space-y-6">
            {/* 12-Month Net Dollar Retention (NDR) Cohort Heatmap */}
            <section className={`rounded-2xl border p-5 sm:p-6 ${ui.card}`}>
              <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                <div>
                  <h2 className="text-base sm:text-lg font-bold tracking-tight">
                    12-Month Net Dollar Retention (NDR) Cohort Heatmap
                  </h2>
                  <p className={`text-xs mt-0.5 ${ui.muted}`}>
                    Tracks seat expansion and enterprise usage upgrades across monthly customer cohorts (100% – 124% expansion)
                  </p>
                </div>

                {/* Live Hovered Cohort Cell Callout */}
                <div className={`px-3.5 py-2 rounded-xl border text-xs font-mono ${ui.subCard}`}>
                  <span className={ui.muted}>Selected Cell: </span>
                  <strong className="text-emerald-400">
                    {hoveredCohortCell.cohort} • M{hoveredCohortCell.monthIdx} →{' '}
                    {hoveredCohortCell.value}% NDR
                  </strong>{' '}
                  <span className={ui.muted}>
                    (Start ARR {hoveredCohortCell.startArr})
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-center border-collapse text-xs font-mono">
                  <thead>
                    <tr className={`border-b text-[11px] ${ui.divider} ${ui.muted}`}>
                      <th className="py-2 pr-3 text-left font-semibold">Cohort</th>
                      <th className="py-2 px-2 font-semibold">Start ARR</th>
                      {Array.from({ length: 12 }).map((_, mIdx) => (
                        <th key={mIdx} className="py-2 px-1.5 font-semibold">
                          M{mIdx}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${ui.divider}`}>
                    {NDR_COHORTS.map((row) => (
                      <tr key={row.cohort}>
                        <td className="py-2 pr-3 text-left font-sans font-semibold whitespace-nowrap">
                          {row.cohort}
                        </td>
                        <td className={`py-2 px-2 whitespace-nowrap ${ui.muted}`}>
                          {row.startArr}
                        </td>
                        {Array.from({ length: 12 }).map((_, mIdx) => {
                          const val = row.values[mIdx];
                          if (val === undefined) {
                            return (
                              <td key={mIdx} className="p-1">
                                <div className="h-8 rounded-md bg-slate-800/20" />
                              </td>
                            );
                          }
                          const bgTone =
                            val >= 120
                              ? 'bg-emerald-500 text-slate-950 font-bold'
                              : val >= 114
                              ? 'bg-emerald-500/75 text-white font-semibold'
                              : val >= 108
                              ? 'bg-emerald-500/45 text-emerald-100'
                              : val >= 103
                              ? 'bg-emerald-500/25 text-emerald-300'
                              : 'bg-emerald-500/15 text-emerald-400';

                          return (
                            <td key={mIdx} className="p-1">
                              <button
                                type="button"
                                onMouseEnter={() =>
                                  setHoveredCohortCell({
                                    cohort: row.cohort,
                                    monthIdx: mIdx,
                                    value: val,
                                    startArr: row.startArr,
                                  })
                                }
                                className={`w-full h-8 rounded-md flex items-center justify-center transition-transform hover:scale-105 ${bgTone}`}
                              >
                                {val}%
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Revenue Breakdown by Tier + Filterable Enterprise Invoice Table */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Tier Breakdown Cards */}
              <section className={`lg:col-span-4 rounded-2xl border p-5 space-y-4 ${ui.card}`}>
                <div>
                  <h3 className="text-base font-bold tracking-tight">
                    Revenue Breakdown by Tier
                  </h3>
                  <p className={`text-xs mt-0.5 ${ui.muted}`}>
                    Active MRR distribution across 500 B2B organizations
                  </p>
                </div>

                {/* Stacked Proportion Bar */}
                <div className="h-3 w-full rounded-full overflow-hidden flex gap-0.5">
                  <div className="w-[61%] bg-emerald-400" title="Enterprise Annual 61%" />
                  <div className="w-[29%] bg-cyan-400" title="Growth Pro 29%" />
                  <div className="w-[10%] bg-indigo-400" title="Starter Team 10%" />
                </div>

                <div className="space-y-3">
                  {[
                    {
                      tier: 'Enterprise Annual',
                      mrrVal: Math.round(mrr * 0.61),
                      share: '61.0%',
                      ndr: '124% NDR',
                      accounts: '28 Enterprise Orgs',
                      dot: 'bg-emerald-400',
                    },
                    {
                      tier: 'Growth Pro',
                      mrrVal: Math.round(mrr * 0.29),
                      share: '29.0%',
                      ndr: '112% NDR',
                      accounts: '154 Mid-Market Teams',
                      dot: 'bg-cyan-400',
                    },
                    {
                      tier: 'Starter Team',
                      mrrVal: Math.round(mrr * 0.1),
                      share: '10.0%',
                      ndr: '101% NDR',
                      accounts: '318 Self-Serve Workspaces',
                      dot: 'bg-indigo-400',
                    },
                  ].map((item) => (
                    <div
                      key={item.tier}
                      className={`p-3.5 rounded-xl border ${ui.subCard}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-2 text-xs font-bold">
                          <span className={`w-2.5 h-2.5 rounded-full ${item.dot}`} />
                          {item.tier}
                        </span>
                        <span className="text-[11px] font-mono font-semibold text-emerald-400">
                          {item.ndr}
                        </span>
                      </div>
                      <div className="mt-2 flex items-baseline justify-between">
                        <span className="text-base font-bold font-mono">
                          {formatUSD(item.mrrVal)}/mo
                        </span>
                        <span className={`text-[11px] ${ui.muted}`}>
                          {item.share} • {item.accounts}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Filterable Enterprise Invoice Table */}
              <section className={`lg:col-span-8 rounded-2xl border p-5 ${ui.card}`}>
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div>
                    <h3 className="text-base font-bold tracking-tight">
                      Enterprise Contract &amp; Invoice Ledger
                    </h3>
                    <p className={`text-xs mt-0.5 ${ui.muted}`}>
                      Automated Stripe Billing &amp; NetSuite revenue recognition schedule
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {['All', 'Paid', 'Scheduled'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setInvoiceFilter(st)}
                        className={`px-2.5 py-1 rounded-lg border text-xs font-medium ${
                          invoiceFilter === st
                            ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                            : `${ui.subCard} ${ui.muted} ${ui.hover}`
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                    <input
                      type="text"
                      value={invoiceSearch}
                      onChange={(e) => setInvoiceSearch(e.target.value)}
                      placeholder="Filter account..."
                      className={`px-3 py-1 rounded-lg border text-xs focus:outline-none focus:border-emerald-500 ${ui.input}`}
                    />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className={`border-b text-[11px] uppercase ${ui.divider} ${ui.muted}`}>
                        <th className="py-2.5 pr-3">Account</th>
                        <th className="py-2.5 px-3">Plan Tier</th>
                        <th className="py-2.5 px-3">MRR / ACV</th>
                        <th className="py-2.5 px-3">Cohort NDR</th>
                        <th className="py-2.5 pl-3 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className={`divide-y ${ui.divider}`}>
                      {ENTERPRISE_INVOICES.filter((inv) => {
                        if (invoiceFilter !== 'All' && inv.status !== invoiceFilter)
                          return false;
                        const q = invoiceSearch.trim().toLowerCase();
                        if (!q) return true;
                        return (
                          inv.customer.toLowerCase().includes(q) ||
                          inv.id.toLowerCase().includes(q)
                        );
                      }).map((inv) => (
                        <tr key={inv.id} className={ui.hover}>
                          <td className="py-3 pr-3">
                            <p className="font-semibold">{inv.customer}</p>
                            <p className={`text-[11px] font-mono ${ui.muted}`}>
                              {inv.id} • {inv.dueDate}
                            </p>
                          </td>
                          <td className="py-3 px-3">{inv.tier}</td>
                          <td className="py-3 px-3 font-mono">
                            <strong className="text-emerald-400">
                              {formatUSD(inv.mrr)}
                            </strong>
                            <span className={ui.muted}> / {formatCompactUSD(inv.acv)}</span>
                          </td>
                          <td className="py-3 px-3 font-mono font-semibold text-cyan-400">
                            {inv.ndr}
                          </td>
                          <td className="py-3 pl-3 text-right">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                                inv.status === 'Paid'
                                  ? 'bg-emerald-500/15 text-emerald-400'
                                  : 'bg-indigo-500/15 text-indigo-300'
                              }`}
                            >
                              {inv.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          </div>
        )}
      </main>

      {/* ======================================================================
          SLIDE-OVER TRANSACTION & AI RISK INSPECTOR DRAWER
         ====================================================================== */}
      {selectedTx && (
        <div
          onClick={() => setSelectedTxId(null)}
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex justify-end"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md h-full border-l p-6 flex flex-col justify-between overflow-y-auto shadow-2xl ${ui.card}`}
          >
            <div className="space-y-5">
              {/* Drawer Header */}
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-700/40">
                <div>
                  <span className="text-[11px] font-mono uppercase text-cyan-400">
                    {selectedTx.id} • {selectedTx.rail}
                  </span>
                  <h3 className="text-lg font-bold mt-0.5">
                    {selectedTx.counterparty}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedTxId(null)}
                  aria-label="Close Inspector"
                  className={`p-1.5 rounded-lg ${ui.hover}`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Settlement Amount & AI Risk Score Banner */}
              <div className={`p-4 rounded-xl border flex items-center justify-between ${ui.subCard}`}>
                <div>
                  <p className={`text-[11px] ${ui.muted}`}>USD Settlement Value</p>
                  <p className="text-2xl font-bold font-mono text-emerald-400 mt-0.5">
                    {formatUSD(selectedTx.usdAmount, 2)}
                  </p>
                  <p className={`text-[11px] font-mono mt-0.5 ${ui.muted}`}>
                    Native: {formatNativeCurrency(selectedTx.nativeAmount, selectedTx.currency)} ({selectedTx.currency})
                  </p>
                </div>

                <div className="text-right">
                  <p className={`text-[11px] ${ui.muted}`}>AI Risk Score</p>
                  <p
                    className={`text-xl font-bold font-mono mt-0.5 ${
                      selectedTx.riskScore >= 70
                        ? 'text-amber-400'
                        : 'text-emerald-400'
                    }`}
                  >
                    {selectedTx.riskScore} / 100
                  </p>
                  <span className="text-[11px] font-semibold">
                    {selectedTx.status}
                  </span>
                </div>
              </div>

              {/* Telemetry Metadata Grid */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className={`p-3 rounded-xl border ${ui.subCard}`}>
                  <p className={`text-[10px] uppercase ${ui.muted}`}>Clearing Latency</p>
                  <p className="font-mono font-semibold mt-1">{selectedTx.latencyMs} ms</p>
                </div>
                <div className={`p-3 rounded-xl border ${ui.subCard}`}>
                  <p className={`text-[10px] uppercase ${ui.muted}`}>Origin Geo-IP</p>
                  <p className="font-semibold mt-1 truncate">{selectedTx.location}</p>
                </div>
                <div className={`col-span-2 p-3 rounded-xl border ${ui.subCard}`}>
                  <p className={`text-[10px] uppercase ${ui.muted}`}>Instrument Fingerprint</p>
                  <p className="font-mono font-semibold mt-1">{selectedTx.fingerprint}</p>
                </div>
              </div>

              {/* Stripe-Style Settlement Timeline */}
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-indigo-400 mb-3">
                  Autonomous Settlement Timeline
                </p>
                <ol className="space-y-3 text-xs border-l-2 border-emerald-500/40 ml-2 pl-4">
                  <li>
                    <p className="font-semibold">1. Payment Intent Authorized</p>
                    <p className={ui.muted}>Cryptographic signature &amp; IBAN/ACH mandate verified</p>
                  </li>
                  <li>
                    <p className="font-semibold">
                      2. VaultPulse AI Risk &amp; AML Screening ({selectedTx.riskScore}/100)
                    </p>
                    <p className={ui.muted}>OFAC sanctions, BIN velocity &amp; device graph evaluated in {selectedTx.latencyMs}ms</p>
                  </li>
                  <li>
                    <p className="font-semibold">3. Institutional Mid-Market FX Locked</p>
                    <p className={ui.muted}>Zero-spread conversion into Treasury Ledger</p>
                  </li>
                  <li>
                    <p className="font-semibold">4. Auto-Sweep Rule Triggered</p>
                    <p className={ui.muted}>Excess operating liquidity queued for 5.18% APY T-Bill sweep</p>
                  </li>
                </ol>
              </div>
            </div>

            {/* One-Click Approve / Refund / Export Receipt Actions */}
            <div className="pt-5 border-t border-slate-700/40 grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleTxAction(selectedTx.id, 'approve')}
                className="py-2.5 px-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold inline-flex items-center justify-center gap-1"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Approve</span>
              </button>
              <button
                type="button"
                onClick={() => handleTxAction(selectedTx.id, 'refund')}
                className={`py-2.5 px-3 rounded-lg border text-xs font-semibold inline-flex items-center justify-center gap-1 text-amber-400 ${ui.subCard} ${ui.hover}`}
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Refund</span>
              </button>
              <button
                type="button"
                onClick={() => handleTxAction(selectedTx.id, 'receipt')}
                className={`py-2.5 px-3 rounded-lg border text-xs font-semibold inline-flex items-center justify-center gap-1 text-cyan-400 ${ui.subCard} ${ui.hover}`}
              >
                <Download className="w-3.5 h-3.5" />
                <span>Receipt</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================================
          QUICK GUIDE MODAL
         ====================================================================== */}
      {guideOpen && (
        <div
          onClick={() => setGuideOpen(false)}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-lg rounded-2xl border p-6 shadow-2xl space-y-4 ${ui.card}`}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-700/40">
              <div className="flex items-center gap-2">
                <Landmark className="w-4 h-4 text-emerald-400" />
                <h2 className="text-base font-bold">
                  VaultPulse OS — Executive Quick Guide
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                className={`p-1.5 rounded-lg ${ui.hover}`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <ul className="space-y-2.5 text-xs leading-relaxed">
              <li>
                <strong className="text-emerald-400">
                  01. Overview &amp; Live Pulse:
                </strong>{' '}
                Scrub the interactive Cash Inflow vs. Outflow chart, click{' '}
                <strong>Simulate Payment Spike</strong>, or click any row in the Global Stream to open the AI Risk Inspector Drawer.
              </li>
              <li>
                <strong className="text-cyan-400">
                  02. Runway Simulator:
                </strong>{' '}
                Move the MRR Growth, AI Compute, Hiring, or T-Bill Allocation sliders (or pick a preset) to watch the top KPI Runway card and 24-month trajectory recalculate live.
              </li>
              <li>
                <strong className="text-indigo-400">
                  03. Treasury &amp; Cards:
                </strong>{' '}
                Execute 0-bps multi-currency FX sweeps across USD, EUR, GBP, and INR vaults and adjust or freeze virtual corporate cards.
              </li>
              <li>
                <strong className="text-amber-400">
                  04. Revenue &amp; Cohorts:
                </strong>{' '}
                Inspect the 12-month Net Dollar Retention expansion heatmap (100%–124%) and filter enterprise contracts.
              </li>
            </ul>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold"
              >
                Explore VaultPulse OS
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}