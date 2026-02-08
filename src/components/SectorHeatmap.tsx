import type { SectorPerformance, TimeframeKey } from '../types/index.ts';

interface SectorHeatmapProps {
  sectors: SectorPerformance[];
  selectedTimeframe: TimeframeKey;
}

function getHeatColor(value: number): { bg: string; text: string } {
  if (value >= 10) return { bg: '#166534', text: '#ffffff' };
  if (value >= 5) return { bg: '#22c55e', text: '#ffffff' };
  if (value >= 2) return { bg: '#86efac', text: '#166534' };
  if (value >= 0) return { bg: '#dcfce7', text: '#166534' };
  if (value >= -2) return { bg: '#fee2e2', text: '#991b1b' };
  if (value >= -5) return { bg: '#fca5a5', text: '#ffffff' };
  if (value >= -10) return { bg: '#ef4444', text: '#ffffff' };
  return { bg: '#991b1b', text: '#ffffff' };
}

export function SectorHeatmap({ sectors, selectedTimeframe }: SectorHeatmapProps) {
  const sorted = [...sectors].sort(
    (a, b) => b.returns[selectedTimeframe] - a.returns[selectedTimeframe]
  );

  return (
    <div style={{
      backgroundColor: '#ffffff',
      borderRadius: 12,
      padding: 16,
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    }}>
      <h3 style={{ margin: '0 0 16px', fontSize: 16, fontWeight: 700, color: '#1f2937' }}>
        Sector Heatmap
      </h3>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))',
        gap: 8,
      }}>
        {sorted.map(sector => {
          const ret = sector.returns[selectedTimeframe];
          const colors = getHeatColor(ret);
          return (
            <div
              key={sector.symbol}
              style={{
                backgroundColor: colors.bg,
                borderRadius: 10,
                padding: 12,
                textAlign: 'center',
                transition: 'transform 0.15s',
                cursor: 'default',
              }}
            >
              <div style={{
                fontSize: 11,
                fontWeight: 700,
                color: colors.text,
                opacity: 0.8,
              }}>
                {sector.symbol}
              </div>
              <div style={{
                fontSize: 20,
                fontWeight: 700,
                color: colors.text,
                margin: '4px 0',
              }}>
                {ret >= 0 ? '+' : ''}{ret.toFixed(1)}%
              </div>
              <div style={{
                fontSize: 10,
                color: colors.text,
                opacity: 0.7,
              }}>
                {sector.sector}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
