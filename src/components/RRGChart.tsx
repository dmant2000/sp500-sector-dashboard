import type { RRGDataPoint } from '../types/index.ts';

interface RRGChartProps {
  data: RRGDataPoint[];
}

const CHART_SIZE = 500;
const PADDING = 50;
const INNER_SIZE = CHART_SIZE - PADDING * 2;

function mapToChart(value: number, center: number, range: number): number {
  return PADDING + ((value - center + range) / (range * 2)) * INNER_SIZE;
}

const QUADRANT_COLORS = {
  leading: '#dcfce7',
  improving: '#dbeafe',
  lagging: '#fee2e2',
  weakening: '#fef9c3',
};

const QUADRANT_LABELS = {
  leading: 'Leading',
  improving: 'Improving',
  lagging: 'Lagging',
  weakening: 'Weakening',
};

export function RRGChart({ data }: RRGChartProps) {
  if (data.length === 0) return null;

  // Determine axis range
  const allRatios = data.flatMap(d => [d.rsRatio, ...d.trail.map(t => t.rsRatio)]);
  const allMomentums = data.flatMap(d => [d.rsMomentum, ...d.trail.map(t => t.rsMomentum)]);
  const maxDeviation = Math.max(
    ...allRatios.map(v => Math.abs(v - 100)),
    ...allMomentums.map(v => Math.abs(v - 100)),
    2 // minimum range
  );
  const range = maxDeviation * 1.3;

  const centerX = mapToChart(100, 100, range);
  const centerY = mapToChart(100, 100, range);

  return (
    <div style={{
      backgroundColor: '#ffffff',
      borderRadius: 12,
      padding: 16,
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    }}>
      <h3 style={{ margin: '0 0 16px', fontSize: 16, fontWeight: 700, color: '#1f2937' }}>
        Relative Rotation Graph (RRG)
      </h3>
      <p style={{ fontSize: 12, color: '#6b7280', margin: '0 0 12px' }}>
        Sectors rotate clockwise through quadrants: Improving → Leading → Weakening → Lagging
      </p>
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <svg width={CHART_SIZE} height={CHART_SIZE} viewBox={`0 0 ${CHART_SIZE} ${CHART_SIZE}`}>
          {/* Quadrant backgrounds */}
          <rect x={centerX} y={PADDING} width={CHART_SIZE - PADDING - centerX} height={centerY - PADDING}
            fill={QUADRANT_COLORS.leading} />
          <rect x={PADDING} y={PADDING} width={centerX - PADDING} height={centerY - PADDING}
            fill={QUADRANT_COLORS.improving} />
          <rect x={PADDING} y={centerY} width={centerX - PADDING} height={CHART_SIZE - PADDING - centerY}
            fill={QUADRANT_COLORS.lagging} />
          <rect x={centerX} y={centerY} width={CHART_SIZE - PADDING - centerX} height={CHART_SIZE - PADDING - centerY}
            fill={QUADRANT_COLORS.weakening} />

          {/* Axis lines */}
          <line x1={centerX} y1={PADDING} x2={centerX} y2={CHART_SIZE - PADDING}
            stroke="#d1d5db" strokeWidth={1} />
          <line x1={PADDING} y1={centerY} x2={CHART_SIZE - PADDING} y2={centerY}
            stroke="#d1d5db" strokeWidth={1} />

          {/* Quadrant labels */}
          <text x={CHART_SIZE - PADDING - 8} y={PADDING + 18} textAnchor="end"
            fontSize={11} fontWeight={600} fill="#166534">{QUADRANT_LABELS.leading}</text>
          <text x={PADDING + 8} y={PADDING + 18} textAnchor="start"
            fontSize={11} fontWeight={600} fill="#1d4ed8">{QUADRANT_LABELS.improving}</text>
          <text x={PADDING + 8} y={CHART_SIZE - PADDING - 8} textAnchor="start"
            fontSize={11} fontWeight={600} fill="#991b1b">{QUADRANT_LABELS.lagging}</text>
          <text x={CHART_SIZE - PADDING - 8} y={CHART_SIZE - PADDING - 8} textAnchor="end"
            fontSize={11} fontWeight={600} fill="#854d0e">{QUADRANT_LABELS.weakening}</text>

          {/* Axis labels */}
          <text x={CHART_SIZE / 2} y={CHART_SIZE - 8} textAnchor="middle"
            fontSize={12} fill="#6b7280">RS-Ratio →</text>
          <text x={12} y={CHART_SIZE / 2} textAnchor="middle"
            fontSize={12} fill="#6b7280" transform={`rotate(-90, 12, ${CHART_SIZE / 2})`}>RS-Momentum →</text>

          {/* Sector trails and points */}
          {data.map(sector => {
            const trail = sector.trail;
            if (trail.length < 2) return null;

            const trailPoints = trail.map(t => ({
              x: mapToChart(t.rsRatio, 100, range),
              y: mapToChart(200 - t.rsMomentum, 100, range), // Invert Y axis
            }));

            const pathData = trailPoints.map((p, i) =>
              `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`
            ).join(' ');

            const lastPoint = trailPoints[trailPoints.length - 1];

            return (
              <g key={sector.symbol}>
                {/* Trail line */}
                <path d={pathData} fill="none" stroke={sector.color} strokeWidth={2}
                  strokeOpacity={0.4} strokeLinecap="round" />
                {/* Current position dot */}
                <circle cx={lastPoint.x} cy={lastPoint.y} r={6}
                  fill={sector.color} stroke="#ffffff" strokeWidth={2} />
                {/* Label */}
                <text x={lastPoint.x + 10} y={lastPoint.y + 4}
                  fontSize={11} fontWeight={600} fill={sector.color}>
                  {sector.symbol}
                </text>
              </g>
            );
          })}

          {/* Border */}
          <rect x={PADDING} y={PADDING} width={INNER_SIZE} height={INNER_SIZE}
            fill="none" stroke="#e5e7eb" strokeWidth={1} />
        </svg>
      </div>

      {/* Legend */}
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        gap: 16,
        marginTop: 12,
        flexWrap: 'wrap',
      }}>
        {data.map(sector => (
          <div key={sector.symbol} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{
              width: 10, height: 10, borderRadius: 5,
              backgroundColor: sector.color,
            }} />
            <span style={{ fontSize: 12, color: '#374151' }}>{sector.sector}</span>
            <span style={{
              fontSize: 11,
              color: sector.quadrant === 'leading' ? '#166534' :
                     sector.quadrant === 'improving' ? '#1d4ed8' :
                     sector.quadrant === 'lagging' ? '#991b1b' : '#854d0e',
              fontWeight: 600,
            }}>
              ({sector.quadrant})
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
