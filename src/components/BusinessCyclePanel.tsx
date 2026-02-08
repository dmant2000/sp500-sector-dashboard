import type { BusinessCycleData } from '../types/index.ts';
import { PHASE_LABELS } from '../data/sectorETFs.ts';

interface BusinessCyclePanelProps {
  data: BusinessCycleData;
}

const PHASE_COLORS: Record<string, string> = {
  earlyRecovery: '#22c55e',
  fullRecovery: '#3b82f6',
  earlyRecession: '#f59e0b',
  fullRecession: '#ef4444',
};

export function BusinessCyclePanel({ data }: BusinessCyclePanelProps) {
  const phaseColor = PHASE_COLORS[data.currentPhase] || '#6b7280';

  return (
    <div style={{
      backgroundColor: '#ffffff',
      borderRadius: 12,
      padding: 20,
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
      borderLeft: `4px solid ${phaseColor}`,
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#1f2937' }}>
          Business Cycle Estimate
        </h3>
        <span style={{
          fontSize: 12,
          fontWeight: 600,
          color: phaseColor,
          backgroundColor: phaseColor + '15',
          padding: '4px 10px',
          borderRadius: 10,
        }}>
          {data.confidence}% confidence
        </span>
      </div>

      <div style={{
        fontSize: 22,
        fontWeight: 700,
        color: phaseColor,
        marginBottom: 8,
      }}>
        {PHASE_LABELS[data.currentPhase]}
      </div>

      <p style={{ fontSize: 14, color: '#6b7280', lineHeight: 1.5, margin: '0 0 16px' }}>
        {data.description}
      </p>

      <div style={{ display: 'flex', gap: 24 }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: '#22c55e', marginBottom: 6 }}>
            Favored Sectors
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
            {data.favoredSectors.map(s => (
              <span key={s} style={{
                fontSize: 12,
                backgroundColor: '#dcfce7',
                color: '#166534',
                padding: '3px 8px',
                borderRadius: 6,
              }}>
                {s}
              </span>
            ))}
          </div>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: '#ef4444', marginBottom: 6 }}>
            Sectors to Avoid
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
            {data.avoidSectors.map(s => (
              <span key={s} style={{
                fontSize: 12,
                backgroundColor: '#fee2e2',
                color: '#991b1b',
                padding: '3px 8px',
                borderRadius: 6,
              }}>
                {s}
              </span>
            ))}
          </div>
        </div>
      </div>

      <p style={{ fontSize: 11, color: '#9ca3af', marginTop: 16, marginBottom: 0, fontStyle: 'italic' }}>
        Based on sector leadership heuristics. Not financial advice.
      </p>
    </div>
  );
}
