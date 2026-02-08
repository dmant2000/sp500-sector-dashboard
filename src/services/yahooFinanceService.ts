import type { WeeklyPrice } from '../types/index.ts';

const YAHOO_FINANCE_BASE_URL = 'https://query1.finance.yahoo.com/v8/finance/chart';

export async function fetchWeeklyPrices(symbol: string): Promise<WeeklyPrice[]> {
  const period1 = Math.floor((Date.now() - 5 * 365 * 24 * 60 * 60 * 1000) / 1000);
  const period2 = Math.floor(Date.now() / 1000);
  const encodedSymbol = symbol.replace('.', '-');

  // Use proxy first (avoids CORS), fall back to direct Yahoo Finance
  let url = `/api/finance/${encodedSymbol}?period1=${period1}&period2=${period2}`;

  try {
    let response = await fetch(url);

    // If proxy fails, try direct Yahoo Finance
    if (!response.ok) {
      url = `${YAHOO_FINANCE_BASE_URL}/${encodedSymbol}?period1=${period1}&period2=${period2}&interval=1wk&includePrePost=false`;
      response = await fetch(url);
    }

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    if (!data.chart?.result?.[0]) {
      throw new Error('No data returned from Yahoo Finance');
    }

    const result = data.chart.result[0];
    const timestamps: number[] = result.timestamp || [];
    const closes: (number | null)[] = result.indicators?.quote?.[0]?.close || [];

    const weeklyPrices: WeeklyPrice[] = [];

    for (let i = 0; i < timestamps.length; i++) {
      if (closes[i] !== null && closes[i] !== undefined) {
        weeklyPrices.push({
          date: new Date(timestamps[i] * 1000),
          close: closes[i] as number,
        });
      }
    }

    return weeklyPrices;
  } catch (error) {
    console.error(`Error fetching data for ${symbol}:`, error);
    throw error;
  }
}
