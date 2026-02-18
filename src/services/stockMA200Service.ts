import type { WeeklyPrice } from '../types/index.ts';
import { fetchWeeklyPrices } from './yahooFinanceService.ts';
import { SP500_STOCKS } from '../data/sp500Stocks.ts';
import type { Stock } from '../data/sp500Stocks.ts';

export interface StockMA200Data {
  symbol: string;
  name: string;
  sector: string;
  currentPrice: number;
  ma200Week: number | null;
  percentFromMA: number | null;
  isBelowMA: boolean;
  weeklyPrices: WeeklyPrice[];
  error?: string;
}

function calculate200WeekMA(prices: WeeklyPrice[]): number | null {
  if (prices.length < 200) return null;
  const last200 = prices.slice(-200);
  const sum = last200.reduce((acc, p) => acc + p.close, 0);
  return sum / 200;
}

export async function fetchAllStockMA200Data(
  onProgress?: (completed: number, total: number) => void,
): Promise<StockMA200Data[]> {
  const total = SP500_STOCKS.length;
  if (onProgress) onProgress(0, total);

  const results: StockMA200Data[] = [];
  const batchSize = 5;
  const delayMs = 1000;

  for (let i = 0; i < SP500_STOCKS.length; i += batchSize) {
    const batch: Stock[] = SP500_STOCKS.slice(i, i + batchSize);

    const batchResults = await Promise.all(
      batch.map(async (stock) => {
        try {
          const prices = await fetchWeeklyPrices(stock.symbol);
          if (prices.length === 0) {
            return {
              symbol: stock.symbol,
              name: stock.name,
              sector: stock.sector,
              currentPrice: 0,
              ma200Week: null,
              percentFromMA: null,
              isBelowMA: false,
              weeklyPrices: [],
              error: 'No price data',
            };
          }

          const currentPrice = prices[prices.length - 1].close;
          const ma200Week = calculate200WeekMA(prices);
          const percentFromMA =
            ma200Week !== null
              ? ((currentPrice - ma200Week) / ma200Week) * 100
              : null;

          return {
            symbol: stock.symbol,
            name: stock.name,
            sector: stock.sector,
            currentPrice,
            ma200Week,
            percentFromMA,
            isBelowMA: percentFromMA !== null && percentFromMA < 0,
            weeklyPrices: prices,
          };
        } catch (err) {
          console.error(`Failed to fetch ${stock.symbol}:`, err);
          return {
            symbol: stock.symbol,
            name: stock.name,
            sector: stock.sector,
            currentPrice: 0,
            ma200Week: null,
            percentFromMA: null,
            isBelowMA: false,
            weeklyPrices: [],
            error: 'Fetch failed',
          };
        }
      }),
    );

    results.push(...batchResults);

    if (onProgress) onProgress(Math.min(i + batchSize, total), total);

    if (i + batchSize < SP500_STOCKS.length) {
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }

  // Sort: below MA first (most negative % first), then above MA sorted by % above
  results.sort((a, b) => {
    if (a.percentFromMA === null && b.percentFromMA === null) return 0;
    if (a.percentFromMA === null) return 1;
    if (b.percentFromMA === null) return -1;
    return a.percentFromMA - b.percentFromMA;
  });

  return results;
}
