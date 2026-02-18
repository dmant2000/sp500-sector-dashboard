import { useState } from 'react';
import type { StockMA200Data } from '../services/stockMA200Service.ts';
import { SECTOR_COLORS } from '../data/sp500Stocks.ts';

interface Props {
  stocks: StockMA200Data[];
}

type SortKey = 'name' | 'sector' | 'price' | 'ma200' | 'pct';
type FilterMode = 'all' | 'below' | 'above';

export function StocksTable({ stocks }: Props) {
  const [sortKey, setSortKey] = useState<SortKey>('pct');
  const [sortAsc, setSortAsc] = useState(true);
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [sectorFilter, setSectorFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const sectors = ['All', ...Array.from(new Set(stocks.map((s) => s.sector))).sort()];

  const belowCount = stocks.filter((s) => s.isBelowMA).length;
  const aboveCount = stocks.filter((s) => !s.isBelowMA && s.percentFromMA !== null).length;

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortAsc((prev) => !prev);
    } else {
      setSortKey(key);
      setSortAsc(true);
    }
  }

  const filtered = stocks
    .filter((s) => {
      if (filterMode === 'below') return s.isBelowMA;
      if (filterMode === 'above') return !s.isBelowMA && s.percentFromMA !== null;
      return true;
    })
    .filter((s) => sectorFilter === 'All' || s.sector === sectorFilter)
    .filter((s) => {
      if (!searchQuery) return true;
      const q = searchQuery.toLowerCase();
      return s.symbol.toLowerCase().includes(q) || s.name.toLowerCase().includes(q);
    })
    .sort((a, b) => {
      let valA: number | string = 0;
      let valB: number | string = 0;
      if (sortKey === 'name') { valA = a.name; valB = b.name; }
      else if (sortKey === 'sector') { valA = a.sector; valB = b.sector; }
      else if (sortKey === 'price') { valA = a.currentPrice; valB = b.currentPrice; }
      else if (sortKey === 'ma200') { valA = a.ma200Week ?? -Infinity; valB = b.ma200Week ?? -Infinity; }
      else if (sortKey === 'pct') { valA = a.percentFromMA ?? -Infinity; valB = b.percentFromMA ?? -Infinity; }

      if (typeof valA === 'string') {
        return sortAsc ? valA.localeCompare(valB as string) : (valB as string).localeCompare(valA);
      }
      return sortAsc ? (valA as number) - (valB as number) : (valB as number) - (valA as number);
    });

  function SortArrow({ col }: { col: SortKey }) {
    if (sortKey !== col) return <span style={{ color: '#d1d5db', marginLeft: 4 }}>↕</span>;
    return <span style={{ color: '#3b82f6', marginLeft: 4 }}>{sortAsc ? '↑' : '↓'}</span>;
  }

  const thStyle: React.CSSProperties = {
    padding: '10px 14px',
    textAlign: 'left',
    fontSize: 12,
    fontWeight: 600,
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    cursor: 'pointer',
    userSelect: 'none',
    whiteSpace: 'nowrap',
    borderBottom: '1px solid #e5e7eb',
    backgroundColor: '#f9fafb',
  };

  return (
    <div style={{
      backgroundColor: '#ffffff',
      borderRadius: 12,
      border: '1px solid #e5e7eb',
      overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{ padding: '20px 20px 16px', borderBottom: '1px solid #f3f4f6' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: '#1f2937' }}>
              S&P 500 Top 50 — 200-Week MA Tracker
            </h2>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: '#6b7280' }}>
              Stocks trading below the 200-week moving average may represent long-term value opportunities.
            </p>
          </div>
          {/* Summary badges */}
          <div style={{ display: 'flex', gap: 8 }}>
            <div style={{
              padding: '6px 14px',
              borderRadius: 20,
              backgroundColor: '#fef2f2',
              border: '1px solid #fecaca',
              fontSize: 13,
              fontWeight: 600,
              color: '#ef4444',
            }}>
              ↓ Below MA: {belowCount}
            </div>
            <div style={{
              padding: '6px 14px',
              borderRadius: 20,
              backgroundColor: '#f0fdf4',
              border: '1px solid #bbf7d0',
              fontSize: 13,
              fontWeight: 600,
              color: '#22c55e',
            }}>
              ↑ Above MA: {aboveCount}
            </div>
          </div>
        </div>

        {/* Controls */}
        <div style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap', alignItems: 'center' }}>
          {/* Search */}
          <input
            type="text"
            placeholder="Search symbol or name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              padding: '6px 12px',
              border: '1px solid #d1d5db',
              borderRadius: 8,
              fontSize: 13,
              color: '#1f2937',
              backgroundColor: '#ffffff',
              outline: 'none',
              width: 200,
            }}
          />

          {/* Filter buttons */}
          {(['all', 'below', 'above'] as FilterMode[]).map((mode) => (
            <button
              key={mode}
              onClick={() => setFilterMode(mode)}
              style={{
                padding: '6px 14px',
                borderRadius: 8,
                border: '1px solid',
                borderColor: filterMode === mode ? '#3b82f6' : '#d1d5db',
                backgroundColor: filterMode === mode ? '#eff6ff' : '#ffffff',
                color: filterMode === mode ? '#3b82f6' : '#6b7280',
                fontSize: 13,
                fontWeight: filterMode === mode ? 600 : 400,
                cursor: 'pointer',
              }}
            >
              {mode === 'all' ? 'All Stocks' : mode === 'below' ? '↓ Below MA' : '↑ Above MA'}
            </button>
          ))}

          {/* Sector filter */}
          <select
            value={sectorFilter}
            onChange={(e) => setSectorFilter(e.target.value)}
            style={{
              padding: '6px 10px',
              border: '1px solid #d1d5db',
              borderRadius: 8,
              fontSize: 13,
              color: '#1f2937',
              backgroundColor: '#ffffff',
              cursor: 'pointer',
            }}
          >
            {sectors.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={thStyle} onClick={() => handleSort('name')}>
                Stock <SortArrow col="name" />
              </th>
              <th style={thStyle} onClick={() => handleSort('sector')}>
                Sector <SortArrow col="sector" />
              </th>
              <th style={{ ...thStyle, textAlign: 'right' }} onClick={() => handleSort('price')}>
                Price <SortArrow col="price" />
              </th>
              <th style={{ ...thStyle, textAlign: 'right' }} onClick={() => handleSort('ma200')}>
                200W MA <SortArrow col="ma200" />
              </th>
              <th style={{ ...thStyle, textAlign: 'right' }} onClick={() => handleSort('pct')}>
                % from MA <SortArrow col="pct" />
              </th>
              <th style={{ ...thStyle, textAlign: 'center' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} style={{ padding: 32, textAlign: 'center', color: '#9ca3af', fontSize: 14 }}>
                  No stocks match your filters.
                </td>
              </tr>
            )}
            {filtered.map((stock, idx) => {
              const isBelow = stock.isBelowMA;
              const pct = stock.percentFromMA;
              const rowBg = idx % 2 === 0 ? '#ffffff' : '#f9fafb';
              const sectorColor = SECTOR_COLORS[stock.sector] ?? '#6b7280';

              return (
                <tr
                  key={stock.symbol}
                  style={{
                    backgroundColor: isBelow ? '#fff5f5' : rowBg,
                    borderBottom: '1px solid #f3f4f6',
                    transition: 'background-color 0.1s',
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLTableRowElement).style.backgroundColor = '#f0f9ff';
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLTableRowElement).style.backgroundColor =
                      isBelow ? '#fff5f5' : rowBg;
                  }}
                >
                  {/* Stock name + symbol */}
                  <td style={{ padding: '10px 14px' }}>
                    <div style={{ fontWeight: 700, fontSize: 14, color: '#1f2937' }}>{stock.symbol}</div>
                    <div style={{ fontSize: 12, color: '#6b7280', marginTop: 1 }}>{stock.name}</div>
                  </td>

                  {/* Sector */}
                  <td style={{ padding: '10px 14px' }}>
                    <span style={{
                      display: 'inline-block',
                      padding: '2px 8px',
                      borderRadius: 12,
                      fontSize: 11,
                      fontWeight: 600,
                      backgroundColor: sectorColor + '20',
                      color: sectorColor,
                      border: `1px solid ${sectorColor}40`,
                    }}>
                      {stock.sector}
                    </span>
                  </td>

                  {/* Current Price */}
                  <td style={{ padding: '10px 14px', textAlign: 'right', fontWeight: 600, fontSize: 14, color: '#1f2937' }}>
                    {stock.currentPrice > 0 ? `$${stock.currentPrice.toFixed(2)}` : '—'}
                  </td>

                  {/* 200W MA */}
                  <td style={{ padding: '10px 14px', textAlign: 'right', fontSize: 14, color: '#6b7280' }}>
                    {stock.ma200Week !== null ? `$${stock.ma200Week.toFixed(2)}` : '—'}
                  </td>

                  {/* % from MA */}
                  <td style={{ padding: '10px 14px', textAlign: 'right' }}>
                    {pct !== null ? (
                      <span style={{
                        fontWeight: 700,
                        fontSize: 14,
                        color: pct < 0 ? '#ef4444' : '#22c55e',
                      }}>
                        {pct > 0 ? '+' : ''}{pct.toFixed(1)}%
                      </span>
                    ) : (
                      <span style={{ color: '#9ca3af', fontSize: 13 }}>Insufficient data</span>
                    )}
                  </td>

                  {/* Status badge */}
                  <td style={{ padding: '10px 14px', textAlign: 'center' }}>
                    {pct !== null ? (
                      <span style={{
                        display: 'inline-block',
                        padding: '3px 10px',
                        borderRadius: 12,
                        fontSize: 11,
                        fontWeight: 700,
                        backgroundColor: isBelow ? '#fef2f2' : '#f0fdf4',
                        color: isBelow ? '#ef4444' : '#22c55e',
                        border: `1px solid ${isBelow ? '#fecaca' : '#bbf7d0'}`,
                      }}>
                        {isBelow ? 'BELOW MA' : 'ABOVE MA'}
                      </span>
                    ) : (
                      <span style={{ color: '#9ca3af', fontSize: 11 }}>N/A</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div style={{
        padding: '12px 20px',
        backgroundColor: '#f9fafb',
        borderTop: '1px solid #e5e7eb',
        fontSize: 12,
        color: '#9ca3af',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <span>Showing {filtered.length} of {stocks.length} stocks</span>
        <span>200-week MA = simple average of last 200 weekly closing prices (~4 years)</span>
      </div>
    </div>
  );
}
