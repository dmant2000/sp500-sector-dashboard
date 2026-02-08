export interface SectorETF {
  symbol: string;
  name: string;
  sector: string;
  color: string;
}

export type TimeframeKey = '1mo' | '3mo' | '6mo' | '12mo';

export interface WeeklyPrice {
  date: Date;
  close: number;
}

export interface SectorPerformance {
  symbol: string;
  sector: string;
  color: string;
  currentPrice: number;
  returns: Record<TimeframeKey, number>;
  relativeStrength: Record<TimeframeKey, number>;
  momentumScore: number;
  weeklyPrices: WeeklyPrice[];
  lastUpdated: Date;
}

export interface RRGDataPoint {
  symbol: string;
  sector: string;
  color: string;
  rsRatio: number;
  rsMomentum: number;
  quadrant: 'leading' | 'weakening' | 'lagging' | 'improving';
  trail: { rsRatio: number; rsMomentum: number }[];
}

export type BusinessCyclePhase =
  | 'earlyRecovery'
  | 'fullRecovery'
  | 'earlyRecession'
  | 'fullRecession';

export interface BusinessCycleData {
  currentPhase: BusinessCyclePhase;
  confidence: number;
  favoredSectors: string[];
  avoidSectors: string[];
  description: string;
}

export interface CorrelationEntry {
  sector1: string;
  sector2: string;
  correlation: number;
}
