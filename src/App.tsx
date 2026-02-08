import { useState, useEffect, useCallback } from 'react';
import { Layout } from './components/Layout.tsx';
import { TimeframeSelector } from './components/TimeframeSelector.tsx';
import { SectorHeatmap } from './components/SectorHeatmap.tsx';
import { RRGChart } from './components/RRGChart.tsx';
import { PerformanceTable } from './components/PerformanceTable.tsx';
import { CorrelationMatrix } from './components/CorrelationMatrix.tsx';
import { BusinessCyclePanel } from './components/BusinessCyclePanel.tsx';
import { fetchAllSectorData } from './services/sectorRotationService.ts';
import type { SectorPerformance, RRGDataPoint, BusinessCycleData, TimeframeKey } from './types/index.ts';
import './App.css';

function App() {
  const [sectors, setSectors] = useState<SectorPerformance[]>([]);
  const [rrg, setRRG] = useState<RRGDataPoint[]>([]);
  const [businessCycle, setBusinessCycle] = useState<BusinessCycleData | null>(null);
  const [correlationMatrix, setCorrelationMatrix] = useState<Map<string, Map<string, number>>>(new Map());
  const [selectedTimeframe, setSelectedTimeframe] = useState<TimeframeKey>('3mo');
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState({ completed: 0, total: 12 });
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const result = await fetchAllSectorData((completed, total) => {
        setProgress({ completed, total });
      });

      setSectors(result.sectors);
      setRRG(result.rrg);
      setBusinessCycle(result.businessCycle);
      setCorrelationMatrix(result.correlationMatrix);
      setLastUpdated(new Date());
    } catch (err) {
      setError('Failed to fetch sector data. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading && sectors.length === 0) {
    return (
      <Layout>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '60vh',
          gap: 16,
        }}>
          <div style={{
            width: 40,
            height: 40,
            border: '3px solid #e5e7eb',
            borderTopColor: '#3b82f6',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
          }} />
          <div style={{ fontSize: 18, fontWeight: 600, color: '#1f2937' }}>
            Loading Sector Data...
          </div>
          <div style={{ fontSize: 14, color: '#6b7280' }}>
            Fetching {progress.completed} / {progress.total} symbols
          </div>
          <div style={{
            width: 200,
            height: 6,
            backgroundColor: '#e5e7eb',
            borderRadius: 3,
            overflow: 'hidden',
          }}>
            <div style={{
              height: '100%',
              width: `${progress.total > 0 ? (progress.completed / progress.total) * 100 : 0}%`,
              backgroundColor: '#3b82f6',
              borderRadius: 3,
              transition: 'width 0.3s ease',
            }} />
          </div>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '60vh',
          gap: 16,
        }}>
          <div style={{ fontSize: 18, fontWeight: 600, color: '#ef4444' }}>
            {error}
          </div>
          <button
            onClick={fetchData}
            style={{
              padding: '10px 24px',
              backgroundColor: '#3b82f6',
              color: '#ffffff',
              border: 'none',
              borderRadius: 8,
              fontSize: 14,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Retry
          </button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* Controls bar */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
        flexWrap: 'wrap',
        gap: 12,
      }}>
        <TimeframeSelector selected={selectedTimeframe} onSelect={setSelectedTimeframe} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {lastUpdated && (
            <span style={{ fontSize: 12, color: '#9ca3af' }}>
              Updated: {lastUpdated.toLocaleTimeString()}
            </span>
          )}
          <button
            onClick={fetchData}
            disabled={loading}
            style={{
              padding: '6px 14px',
              backgroundColor: loading ? '#e5e7eb' : '#3b82f6',
              color: loading ? '#9ca3af' : '#ffffff',
              border: 'none',
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 600,
              cursor: loading ? 'not-allowed' : 'pointer',
            }}
          >
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </div>

      {/* Heatmap + Business Cycle */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
        gap: 20,
        marginBottom: 20,
      }}>
        <SectorHeatmap sectors={sectors} selectedTimeframe={selectedTimeframe} />
        {businessCycle && <BusinessCyclePanel data={businessCycle} />}
      </div>

      {/* RRG Chart */}
      <div style={{ marginBottom: 20 }}>
        <RRGChart data={rrg} />
      </div>

      {/* Performance Table */}
      <div style={{ marginBottom: 20 }}>
        <PerformanceTable sectors={sectors} selectedTimeframe={selectedTimeframe} />
      </div>

      {/* Correlation Matrix */}
      <div style={{ marginBottom: 20 }}>
        <CorrelationMatrix matrix={correlationMatrix} />
      </div>

      {/* Disclaimer */}
      <div style={{
        textAlign: 'center',
        padding: '20px 0',
        fontSize: 12,
        color: '#9ca3af',
      }}>
        This is for informational purposes only. Not financial advice. Data from Yahoo Finance.
      </div>
    </Layout>
  );
}

export default App;
