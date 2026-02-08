import type { SectorETF } from '../types/index.ts';

export const SECTOR_ETFS: SectorETF[] = [
  { symbol: 'XLK', name: 'Technology Select Sector SPDR', sector: 'Technology', color: '#3b82f6' },
  { symbol: 'XLF', name: 'Financial Select Sector SPDR', sector: 'Financials', color: '#22c55e' },
  { symbol: 'XLE', name: 'Energy Select Sector SPDR', sector: 'Energy', color: '#f59e0b' },
  { symbol: 'XLV', name: 'Health Care Select Sector SPDR', sector: 'Health Care', color: '#ef4444' },
  { symbol: 'XLY', name: 'Consumer Discretionary Select SPDR', sector: 'Consumer Discretionary', color: '#a855f7' },
  { symbol: 'XLP', name: 'Consumer Staples Select Sector SPDR', sector: 'Consumer Staples', color: '#06b6d4' },
  { symbol: 'XLI', name: 'Industrial Select Sector SPDR', sector: 'Industrials', color: '#64748b' },
  { symbol: 'XLB', name: 'Materials Select Sector SPDR', sector: 'Materials', color: '#d97706' },
  { symbol: 'XLU', name: 'Utilities Select Sector SPDR', sector: 'Utilities', color: '#059669' },
  { symbol: 'XLRE', name: 'Real Estate Select Sector SPDR', sector: 'Real Estate', color: '#dc2626' },
  { symbol: 'XLC', name: 'Communication Services Select SPDR', sector: 'Communication Services', color: '#7c3aed' },
];

export const BENCHMARK_ETF: SectorETF = {
  symbol: 'SPY',
  name: 'SPDR S&P 500 ETF Trust',
  sector: 'Benchmark',
  color: '#1f2937',
};

export const BUSINESS_CYCLE_SECTORS: Record<string, {
  favored: string[];
  neutral: string[];
  avoid: string[];
}> = {
  earlyRecovery: {
    favored: ['Financials', 'Consumer Discretionary', 'Real Estate', 'Industrials'],
    neutral: ['Technology', 'Materials', 'Communication Services'],
    avoid: ['Utilities', 'Consumer Staples', 'Health Care'],
  },
  fullRecovery: {
    favored: ['Technology', 'Industrials', 'Materials'],
    neutral: ['Consumer Discretionary', 'Communication Services', 'Financials'],
    avoid: ['Utilities', 'Consumer Staples', 'Energy'],
  },
  earlyRecession: {
    favored: ['Energy', 'Materials', 'Utilities'],
    neutral: ['Health Care', 'Consumer Staples', 'Industrials'],
    avoid: ['Technology', 'Consumer Discretionary', 'Financials'],
  },
  fullRecession: {
    favored: ['Consumer Staples', 'Health Care', 'Utilities'],
    neutral: ['Communication Services', 'Real Estate'],
    avoid: ['Financials', 'Consumer Discretionary', 'Technology', 'Industrials'],
  },
};

export const PHASE_DESCRIPTIONS: Record<string, string> = {
  earlyRecovery: 'Economy is recovering. Financial and cyclical sectors typically lead.',
  fullRecovery: 'Economy is expanding. Technology and industrial sectors typically lead.',
  earlyRecession: 'Economy is slowing. Commodity and defensive sectors may outperform.',
  fullRecession: 'Economy is contracting. Defensive sectors typically provide shelter.',
};

export const PHASE_LABELS: Record<string, string> = {
  earlyRecovery: 'Early Recovery',
  fullRecovery: 'Full Recovery',
  earlyRecession: 'Early Recession',
  fullRecession: 'Full Recession',
};
