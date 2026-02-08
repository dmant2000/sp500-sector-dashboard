import type { WeeklyPrice, SectorPerformance, RRGDataPoint, BusinessCycleData, BusinessCyclePhase, TimeframeKey } from '../types/index.ts';
import { fetchWeeklyPrices } from './yahooFinanceService.ts';
import { SECTOR_ETFS, BENCHMARK_ETF, BUSINESS_CYCLE_SECTORS, PHASE_DESCRIPTIONS } from '../data/sectorETFs.ts';

const TIMEFRAME_WEEKS: Record<TimeframeKey, number> = {
  '1mo': 4,
  '3mo': 13,
  '6mo': 26,
  '12mo': 52,
};

const ALL_TIMEFRAMES: TimeframeKey[] = ['1mo', '3mo', '6mo', '12mo'];

function calculateReturn(prices: WeeklyPrice[], weeks: number): number {
  if (prices.length < weeks + 1) return 0;
  const endPrice = prices[prices.length - 1].close;
  const startPrice = prices[prices.length - 1 - weeks].close;
  if (startPrice === 0) return 0;
  return ((endPrice - startPrice) / startPrice) * 100;
}

function calculateRelativeStrength(
  sectorPrices: WeeklyPrice[],
  benchmarkPrices: WeeklyPrice[],
  weeks: number,
): number {
  return calculateReturn(sectorPrices, weeks) - calculateReturn(benchmarkPrices, weeks);
}

function calculateMomentumScore(relativeStrength: Record<TimeframeKey, number>): number {
  const weights: Record<TimeframeKey, number> = {
    '1mo': 0.40,
    '3mo': 0.30,
    '6mo': 0.20,
    '12mo': 0.10,
  };

  let weightedRS = 0;
  for (const tf of ALL_TIMEFRAMES) {
    weightedRS += relativeStrength[tf] * weights[tf];
  }

  return Math.round(Math.max(0, Math.min(100, (weightedRS + 20) / 40 * 100)));
}

function sma(data: number[], period: number): number[] {
  const result: number[] = [];
  for (let i = 0; i < data.length; i++) {
    if (i < period - 1) {
      result.push(NaN);
      continue;
    }
    let sum = 0;
    for (let j = i - period + 1; j <= i; j++) {
      sum += data[j];
    }
    result.push(sum / period);
  }
  return result;
}

export function computeRRGDataPoint(
  sectorPrices: WeeklyPrice[],
  spyPrices: WeeklyPrice[],
  sectorSymbol: string,
  sectorName: string,
  sectorColor: string,
  smaPeriod: number = 10,
): RRGDataPoint {
  const minLen = Math.min(sectorPrices.length, spyPrices.length);
  const alignedSector = sectorPrices.slice(-minLen);
  const alignedSpy = spyPrices.slice(-minLen);

  const rawRS: number[] = [];
  for (let i = 0; i < minLen; i++) {
    rawRS.push(alignedSpy[i].close === 0 ? 1 : alignedSector[i].close / alignedSpy[i].close);
  }

  const rsAvg = sma(rawRS, smaPeriod);
  const rsRatioLine: number[] = [];
  for (let i = 0; i < rawRS.length; i++) {
    if (isNaN(rsAvg[i]) || rsAvg[i] === 0) {
      rsRatioLine.push(NaN);
    } else {
      rsRatioLine.push((rawRS[i] / rsAvg[i]) * 100);
    }
  }

  const validRsRatio = rsRatioLine.filter(v => !isNaN(v));
  const rsRatioAvg = sma(validRsRatio, smaPeriod);
  const rsMomentumLine: number[] = [];
  for (let i = 0; i < validRsRatio.length; i++) {
    if (i < rsRatioAvg.length && !isNaN(rsRatioAvg[i]) && rsRatioAvg[i] !== 0) {
      rsMomentumLine.push((validRsRatio[i] / rsRatioAvg[i]) * 100);
    }
  }

  const latestRsRatio = validRsRatio.length > 0 ? validRsRatio[validRsRatio.length - 1] : 100;
  const latestRsMomentum = rsMomentumLine.length > 0 ? rsMomentumLine[rsMomentumLine.length - 1] : 100;

  let quadrant: 'leading' | 'weakening' | 'lagging' | 'improving';
  if (latestRsRatio > 100 && latestRsMomentum > 100) quadrant = 'leading';
  else if (latestRsRatio > 100 && latestRsMomentum <= 100) quadrant = 'weakening';
  else if (latestRsRatio <= 100 && latestRsMomentum <= 100) quadrant = 'lagging';
  else quadrant = 'improving';

  const trailLength = 8;
  const trail: { rsRatio: number; rsMomentum: number }[] = [];
  const momentumOffset = validRsRatio.length - rsMomentumLine.length;
  for (let i = Math.max(0, validRsRatio.length - trailLength); i < validRsRatio.length; i++) {
    const mIdx = i - momentumOffset;
    if (mIdx >= 0 && mIdx < rsMomentumLine.length) {
      trail.push({ rsRatio: validRsRatio[i], rsMomentum: rsMomentumLine[mIdx] });
    }
  }

  return { symbol: sectorSymbol, sector: sectorName, color: sectorColor, rsRatio: latestRsRatio, rsMomentum: latestRsMomentum, quadrant, trail };
}

export function estimateBusinessCyclePhase(sectors: SectorPerformance[]): BusinessCycleData {
  const sorted = [...sectors].sort((a, b) => b.relativeStrength['3mo'] - a.relativeStrength['3mo']);
  const topSectors = sorted.slice(0, 3).map(s => s.sector);
  const bottomSectors = sorted.slice(-3).map(s => s.sector);

  const phases: BusinessCyclePhase[] = ['earlyRecovery', 'fullRecovery', 'earlyRecession', 'fullRecession'];
  let bestPhase: BusinessCyclePhase = 'fullRecovery';
  let bestScore = -Infinity;
  let secondBestScore = -Infinity;

  for (const phase of phases) {
    const config = BUSINESS_CYCLE_SECTORS[phase];
    let score = 0;
    for (const sector of config.favored) {
      if (topSectors.includes(sector)) score += 2;
      if (bottomSectors.includes(sector)) score -= 1;
    }
    for (const sector of config.avoid) {
      if (bottomSectors.includes(sector)) score += 1;
    }
    if (score > bestScore) {
      secondBestScore = bestScore;
      bestScore = score;
      bestPhase = phase;
    } else if (score > secondBestScore) {
      secondBestScore = score;
    }
  }

  const confidence = Math.min(100, Math.max(20,
    bestScore > 0 ? Math.round(((bestScore - Math.max(secondBestScore, 0)) / bestScore) * 100) : 20
  ));

  const config = BUSINESS_CYCLE_SECTORS[bestPhase];
  return {
    currentPhase: bestPhase,
    confidence,
    favoredSectors: config.favored,
    avoidSectors: config.avoid,
    description: PHASE_DESCRIPTIONS[bestPhase],
  };
}

export function calculateCorrelationMatrix(
  pricesMap: Map<string, WeeklyPrice[]>,
  weeks: number = 52,
): Map<string, Map<string, number>> {
  function weeklyReturns(prices: WeeklyPrice[], n: number): number[] {
    const recent = prices.slice(-n);
    const returns: number[] = [];
    for (let i = 1; i < recent.length; i++) {
      returns.push((recent[i].close - recent[i - 1].close) / recent[i - 1].close);
    }
    return returns;
  }

  function pearsonCorrelation(a: number[], b: number[]): number {
    const n = Math.min(a.length, b.length);
    if (n === 0) return 0;
    const meanA = a.slice(0, n).reduce((s, v) => s + v, 0) / n;
    const meanB = b.slice(0, n).reduce((s, v) => s + v, 0) / n;
    let cov = 0, varA = 0, varB = 0;
    for (let i = 0; i < n; i++) {
      const dA = a[i] - meanA;
      const dB = b[i] - meanB;
      cov += dA * dB;
      varA += dA * dA;
      varB += dB * dB;
    }
    const denom = Math.sqrt(varA * varB);
    return denom === 0 ? 0 : cov / denom;
  }

  const returnSeriesMap = new Map<string, number[]>();
  for (const [symbol, prices] of pricesMap) {
    returnSeriesMap.set(symbol, weeklyReturns(prices, weeks));
  }

  const matrix = new Map<string, Map<string, number>>();
  const symbols = Array.from(returnSeriesMap.keys());
  for (const s1 of symbols) {
    const row = new Map<string, number>();
    for (const s2 of symbols) {
      row.set(s2, pearsonCorrelation(returnSeriesMap.get(s1)!, returnSeriesMap.get(s2)!));
    }
    matrix.set(s1, row);
  }

  return matrix;
}

export async function fetchAllSectorData(
  onProgress?: (completed: number, total: number) => void,
): Promise<{
  sectors: SectorPerformance[];
  rrg: RRGDataPoint[];
  businessCycle: BusinessCycleData;
  correlationMatrix: Map<string, Map<string, number>>;
}> {
  const total = SECTOR_ETFS.length + 1;

  if (onProgress) onProgress(0, total);
  const spyPrices = await fetchWeeklyPrices(BENCHMARK_ETF.symbol);
  if (onProgress) onProgress(1, total);

  const batchSize = 5;
  const delayMs = 1000;
  const sectors: SectorPerformance[] = [];
  const rrg: RRGDataPoint[] = [];
  const pricesMap = new Map<string, WeeklyPrice[]>();

  for (let i = 0; i < SECTOR_ETFS.length; i += batchSize) {
    const batch = SECTOR_ETFS.slice(i, i + batchSize);

    const batchResults = await Promise.all(
      batch.map(async (etf) => {
        try {
          const prices = await fetchWeeklyPrices(etf.symbol);
          return { etf, prices };
        } catch (error) {
          console.error(`Failed to fetch ${etf.symbol}:`, error);
          return null;
        }
      }),
    );

    for (const result of batchResults) {
      if (!result || result.prices.length === 0) continue;

      const { etf, prices } = result;
      const currentPrice = prices[prices.length - 1].close;
      pricesMap.set(etf.symbol, prices);

      const returns: Record<TimeframeKey, number> = {} as Record<TimeframeKey, number>;
      const relativeStrength: Record<TimeframeKey, number> = {} as Record<TimeframeKey, number>;

      for (const tf of ALL_TIMEFRAMES) {
        const weeks = TIMEFRAME_WEEKS[tf];
        returns[tf] = calculateReturn(prices, weeks);
        relativeStrength[tf] = calculateRelativeStrength(prices, spyPrices, weeks);
      }

      sectors.push({
        symbol: etf.symbol,
        sector: etf.sector,
        color: etf.color,
        currentPrice,
        returns,
        relativeStrength,
        momentumScore: calculateMomentumScore(relativeStrength),
        weeklyPrices: prices,
        lastUpdated: new Date(),
      });

      rrg.push(computeRRGDataPoint(prices, spyPrices, etf.symbol, etf.sector, etf.color));
    }

    if (onProgress) onProgress(Math.min(1 + i + batchSize, total), total);

    if (i + batchSize < SECTOR_ETFS.length) {
      await new Promise(resolve => setTimeout(resolve, delayMs));
    }
  }

  sectors.sort((a, b) => b.momentumScore - a.momentumScore);
  const businessCycle = estimateBusinessCyclePhase(sectors);
  const correlationMatrix = calculateCorrelationMatrix(pricesMap);

  return { sectors, rrg, businessCycle, correlationMatrix };
}
