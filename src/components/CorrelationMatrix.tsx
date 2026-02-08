import { SECTOR_ETFS } from '../data/sectorETFs.ts';

interface CorrelationMatrixProps {
  matrix: Map<string, Map<string, number>>;
}

function getCorrelationColor(value: number): string {
  if (value >= 0.8) return '#166534';
  if (value >= 0.6) return '#22c55e';
  if (value >= 0.4) return '#86efac';
  if (value >= 0.2) return '#dcfce7';
  if (value >= -0.2) return '#f3f4f6';
  if (value >= -0.4) return '#fee2e2';
  if (value >= -0.6) return '#fca5a5';
  if (value >= -0.8) return '#ef4444';
  return '#991b1b';
}

function getTextColor(value: number): string {
  if (Math.abs(value) >= 0.6) return '#ffffff';
  return '#374151';
}

export function CorrelationMatrix({ matrix }: CorrelationMatrixProps) {
  const symbols = SECTOR_ETFS.map(e => e.symbol).filter(s => matrix.has(s));

  if (symbols.length === 0) return null;

  return (
    <div style={{
      backgroundColor: '#ffffff',
      borderRadius: 12,
      padding: 16,
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    }}>
      <h3 style={{ margin: '0 0 4px', fontSize: 16, fontWeight: 700, color: '#1f2937' }}>
        Correlation Matrix
      </h3>
      <p style={{ fontSize: 12, color: '#6b7280', margin: '0 0 16px' }}>
        52-week rolling correlation between sector weekly returns
      </p>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ borderCollapse: 'collapse', margin: '0 auto' }}>
          <thead>
            <tr>
              <th style={{ padding: 4, fontSize: 10, color: '#6b7280' }}></th>
              {symbols.map(sym => (
                <th key={sym} style={{
                  padding: '4px 2px',
                  fontSize: 10,
                  fontWeight: 600,
                  color: '#374151',
                  writingMode: 'vertical-lr',
                  textAlign: 'center',
                  height: 60,
                }}>
                  {sym}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {symbols.map(s1 => (
              <tr key={s1}>
                <td style={{
                  padding: '4px 8px 4px 4px',
                  fontSize: 10,
                  fontWeight: 600,
                  color: '#374151',
                  textAlign: 'right',
                  whiteSpace: 'nowrap',
                }}>
                  {s1}
                </td>
                {symbols.map(s2 => {
                  const corr = matrix.get(s1)?.get(s2) ?? 0;
                  const bg = getCorrelationColor(corr);
                  const color = getTextColor(corr);
                  return (
                    <td key={s2} style={{
                      width: 38,
                      height: 38,
                      textAlign: 'center',
                      backgroundColor: bg,
                      fontSize: 10,
                      fontWeight: 600,
                      color,
                      border: '1px solid #ffffff',
                      borderRadius: 2,
                    }}
                      title={`${s1} vs ${s2}: ${corr.toFixed(3)}`}
                    >
                      {corr.toFixed(2)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* Color legend */}
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 4,
        marginTop: 12,
        fontSize: 10,
        color: '#6b7280',
      }}>
        <span>-1.0</span>
        {[-0.8, -0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6, 0.8, 1.0].map(v => (
          <div key={v} style={{
            width: 20,
            height: 12,
            backgroundColor: getCorrelationColor(v),
            borderRadius: 2,
          }} />
        ))}
        <span>+1.0</span>
      </div>
    </div>
  );
}
