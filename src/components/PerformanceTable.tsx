import { useState } from 'react';
import type { SectorPerformance, TimeframeKey } from '../types/index.ts';

interface PerformanceTableProps {
  sectors: SectorPerformance[];
  selectedTimeframe: TimeframeKey;
}

type SortKey = 'sector' | 'price' | 'return' | 'rs' | 'momentum';

function formatPercent(val: number): string {
  return `${val >= 0 ? '+' : ''}${val.toFixed(1)}%`;
}

function getColor(val: number): string {
  if (val >= 5) return '#166534';
  if (val >= 0) return '#22c55e';
  if (val >= -5) return '#ef4444';
  return '#991b1b';
}

export function PerformanceTable({ sectors, selectedTimeframe }: PerformanceTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('momentum');
  const [sortAsc, setSortAsc] = useState(false);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc(!sortAsc);
    } else {
      setSortKey(key);
      setSortAsc(false);
    }
  };

  const sorted = [...sectors].sort((a, b) => {
    let diff = 0;
    switch (sortKey) {
      case 'sector': diff = a.sector.localeCompare(b.sector); break;
      case 'price': diff = b.currentPrice - a.currentPrice; break;
      case 'return': diff = b.returns[selectedTimeframe] - a.returns[selectedTimeframe]; break;
      case 'rs': diff = b.relativeStrength[selectedTimeframe] - a.relativeStrength[selectedTimeframe]; break;
      case 'momentum': diff = b.momentumScore - a.momentumScore; break;
    }
    return sortAsc ? -diff : diff;
  });

  const headerStyle: React.CSSProperties = {
    padding: '10px 12px',
    textAlign: 'left',
    fontSize: 12,
    fontWeight: 600,
    color: '#6b7280',
    cursor: 'pointer',
    userSelect: 'none',
    borderBottom: '2px solid #e5e7eb',
  };

  const cellStyle: React.CSSProperties = {
    padding: '12px',
    fontSize: 14,
    borderBottom: '1px solid #f3f4f6',
  };

  const arrow = (key: SortKey) => sortKey === key ? (sortAsc ? ' ↑' : ' ↓') : '';

  return (
    <div style={{
      backgroundColor: '#ffffff',
      borderRadius: 12,
      overflow: 'hidden',
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    }}>
      <div style={{ padding: '16px 16px 0', borderBottom: '1px solid #f3f4f6' }}>
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#1f2937', paddingBottom: 12 }}>
          Sector Rankings
        </h3>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={headerStyle} onClick={() => handleSort('sector')}>Sector{arrow('sector')}</th>
              <th style={{ ...headerStyle, textAlign: 'right' }} onClick={() => handleSort('price')}>Price{arrow('price')}</th>
              <th style={{ ...headerStyle, textAlign: 'right' }} onClick={() => handleSort('return')}>Return{arrow('return')}</th>
              <th style={{ ...headerStyle, textAlign: 'right' }} onClick={() => handleSort('rs')}>RS vs SPY{arrow('rs')}</th>
              <th style={{ ...headerStyle, textAlign: 'right' }} onClick={() => handleSort('momentum')}>Momentum{arrow('momentum')}</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map(sector => (
              <tr key={sector.symbol} style={{ transition: 'background-color 0.15s' }}>
                <td style={cellStyle}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{
                      width: 10,
                      height: 10,
                      borderRadius: 5,
                      backgroundColor: sector.color,
                    }} />
                    <div>
                      <div style={{ fontWeight: 600, color: '#1f2937' }}>{sector.sector}</div>
                      <div style={{ fontSize: 12, color: '#9ca3af' }}>{sector.symbol}</div>
                    </div>
                  </div>
                </td>
                <td style={{ ...cellStyle, textAlign: 'right', fontWeight: 500 }}>
                  ${sector.currentPrice.toFixed(2)}
                </td>
                <td style={{ ...cellStyle, textAlign: 'right' }}>
                  <span style={{
                    color: getColor(sector.returns[selectedTimeframe]),
                    fontWeight: 600,
                  }}>
                    {formatPercent(sector.returns[selectedTimeframe])}
                  </span>
                </td>
                <td style={{ ...cellStyle, textAlign: 'right' }}>
                  <span style={{
                    color: getColor(sector.relativeStrength[selectedTimeframe]),
                    fontWeight: 600,
                  }}>
                    {formatPercent(sector.relativeStrength[selectedTimeframe])}
                  </span>
                </td>
                <td style={{ ...cellStyle, textAlign: 'right' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'flex-end' }}>
                    <div style={{
                      width: 60,
                      height: 6,
                      backgroundColor: '#f3f4f6',
                      borderRadius: 3,
                      overflow: 'hidden',
                    }}>
                      <div style={{
                        height: '100%',
                        width: `${sector.momentumScore}%`,
                        backgroundColor: sector.momentumScore >= 60 ? '#22c55e' : sector.momentumScore >= 40 ? '#f59e0b' : '#ef4444',
                        borderRadius: 3,
                      }} />
                    </div>
                    <span style={{ fontWeight: 700, fontSize: 13, minWidth: 24 }}>
                      {sector.momentumScore}
                    </span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
