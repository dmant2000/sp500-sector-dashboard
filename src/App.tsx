import { useState, useEffect, useCallback } from 'react';
import { Layout } from './components/Layout.tsx';
import { TimeframeSelector } from './components/TimeframeSelector.tsx';
import { SectorHeatmap } from './components/SectorHeatmap.tsx';
import { RRGChart } from './components/RRGChart.tsx';
import { PerformanceTable } from './components/PerformanceTable.tsx';
import { CorrelationMatrix } from './components/CorrelationMatrix.tsx';
import { BusinessCyclePanel } from './components/BusinessCyclePanel.tsx';
import { StocksTable } from './components/StocksTable.tsx';
import { fetchAllSectorData } from './services/sectorRotationService.ts';
import { fetchAllStockMA200Data } from './services/stockMA200Service.ts';
import type { SectorPerformance, RRGDataPoint, BusinessCycleData, TimeframeKey } from './types/index.ts';
import type { StockMA200Data } from './services/stockMA200Service.ts';
import './App.css';

type TabKey = 'sectors' | 'stocks';

function LoadingScreen({ label, completed, total }: { label: string; completed: number; total: number }) {
  return (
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
      <div style={{ fontSize: 18, fontWeight: 600, color: '#1f2937' }}>{label}</div>
      <div style={{ fontSize: 14, color: '#6b7280' }}>
        Fetching {completed} / {total} symbols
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
          width: `${total > 0 ? (completed / total) * 100 : 0}%`,
          backgroundColor: '#3b82f6',
          borderRadius: 3,
          transition: 'width 0.3s ease',
        }} />
      </div>
    </div>
  );
}

function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('sectors');

  // --- Sectors tab state ---
  const [sectors, setSectors] = useState<SectorPerformance[]>([]);
  const [rrg, setRRG] = useState<RRGDataPoint[]>([]);
  const [businessCycle, setBusinessCycle] = useState<BusinessCycleData | null>(null);
  const [correlationMatrix, setCorrelationMatrix] = useState<Map<string, Map<string, number>>>(new Map());
  const [selectedTimeframe, setSelectedTimeframe] = useState<TimeframeKey>('3mo');
  const [sectorsLoading, setSectorsLoading] = useState(false);
  const [sectorsProgress, setSectorsProgress] = useState({ completed: 0, total: 12 });
  const [sectorsError, setSectorsError] = useState<string | null>(null);
  const [sectorsLastUpdated, setSectorsLastUpdated] = useState<Date | null>(null);

  // --- Stocks tab state ---
  const [stocks, setStocks] = useState<StockMA200Data[]>([]);
  const [stocksLoading, setStocksLoading] = useState(false);
  const [stocksProgress, setStocksProgress] = useState({ completed: 0, total: 50 });
  const [stocksError, setStocksError] = useState<string | null>(null);
  const [stocksLastUpdated, setStocksLastUpdated] = useState<Date | null>(null);

  const fetchSectorData = useCallback(async () => {
    try {
      setSectorsLoading(true);
      setSectorsError(null);
      const result = await fetchAllSectorData((completed, total) => {
        setSectorsProgress({ completed, total });
      });
      setSectors(result.sectors);
      setRRG(result.rrg);
      setBusinessCycle(result.businessCycle);
      setCorrelationMatrix(result.correlationMatrix);
      setSectorsLastUpdated(new Date());
    } catch (err) {
      setSectorsError('Failed to fetch sector data. Please try again.');
      console.error(err);
    } finally {
      setSectorsLoading(false);
    }
  }, []);

  const fetchStockData = useCallback(async () => {
    try {
      setStocksLoading(true);
      setStocksError(null);
      const result = await fetchAllStockMA200Data((completed, total) => {
        setStocksProgress({ completed, total });
      });
      setStocks(result);
      setStocksLastUpdated(new Date());
    } catch (err) {
      setStocksError('Failed to fetch stock data. Please try again.');
      console.error(err);
    } finally {
      setStocksLoading(false);
    }
  }, []);

  // Load sectors on mount
  useEffect(() => {
    fetchSectorData();
  }, [fetchSectorData]);

  // Load stocks when Stocks tab is first opened
  useEffect(() => {
    if (activeTab === 'stocks' && stocks.length === 0 && !stocksLoading) {
      fetchStockData();
    }
  }, [activeTab, stocks.length, stocksLoading, fetchStockData]);

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'sectors', label: 'Sector Rotation' },
    { key: 'stocks', label: '200W MA Dip Finder' },
  ];

  const tabBarStyle: React.CSSProperties = {
    display: 'flex',
    gap: 4,
    marginBottom: 24,
    borderBottom: '2px solid #e5e7eb',
    paddingBottom: 0,
  };

  function tabStyle(key: TabKey): React.CSSProperties {
    const active = activeTab === key;
    return {
      padding: '10px 20px',
      fontSize: 14,
      fontWeight: active ? 700 : 500,
      color: active ? '#3b82f6' : '#6b7280',
      backgroundColor: 'transparent',
      border: 'none',
      borderBottom: active ? '2px solid #3b82f6' : '2px solid transparent',
      marginBottom: -2,
      cursor: 'pointer',
      transition: 'all 0.15s',
    };
  }

  // ---- Sectors tab render ----
  const renderSectorsTab = () => {
    if (sectorsLoading && sectors.length === 0) {
      return <LoadingScreen label="Loading Sector Data..." completed={sectorsProgress.completed} total={sectorsProgress.total} />;
    }
    if (sectorsError) {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '40vh', gap: 16 }}>
          <div style={{ fontSize: 16, fontWeight: 600, color: '#ef4444' }}>{sectorsError}</div>
          <button onClick={fetchSectorData} style={{ padding: '10px 24px', backgroundColor: '#3b82f6', color: '#fff', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
            Retry
          </button>
        </div>
      );
    }
    return (
      <>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
          <TimeframeSelector selected={selectedTimeframe} onSelect={setSelectedTimeframe} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {sectorsLastUpdated && (
              <span style={{ fontSize: 12, color: '#9ca3af' }}>
                Updated: {sectorsLastUpdated.toLocaleTimeString()}
              </span>
            )}
            <button
              onClick={fetchSectorData}
              disabled={sectorsLoading}
              style={{
                padding: '6px 14px',
                backgroundColor: sectorsLoading ? '#e5e7eb' : '#3b82f6',
                color: sectorsLoading ? '#9ca3af' : '#ffffff',
                border: 'none',
                borderRadius: 8,
                fontSize: 13,
                fontWeight: 600,
                cursor: sectorsLoading ? 'not-allowed' : 'pointer',
              }}
            >
              {sectorsLoading ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: 20, marginBottom: 20 }}>
          <SectorHeatmap sectors={sectors} selectedTimeframe={selectedTimeframe} />
          {businessCycle && <BusinessCyclePanel data={businessCycle} />}
        </div>
        <div style={{ marginBottom: 20 }}>
          <RRGChart data={rrg} />
        </div>
        <div style={{ marginBottom: 20 }}>
          <PerformanceTable sectors={sectors} selectedTimeframe={selectedTimeframe} />
        </div>
        <div style={{ marginBottom: 20 }}>
          <CorrelationMatrix matrix={correlationMatrix} />
        </div>
      </>
    );
  };

  // ---- Stocks tab render ----
  const renderStocksTab = () => {
    if (stocksLoading && stocks.length === 0) {
      return <LoadingScreen label="Loading Stock Data..." completed={stocksProgress.completed} total={stocksProgress.total} />;
    }
    if (stocksError) {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '40vh', gap: 16 }}>
          <div style={{ fontSize: 16, fontWeight: 600, color: '#ef4444' }}>{stocksError}</div>
          <button onClick={fetchStockData} style={{ padding: '10px 24px', backgroundColor: '#3b82f6', color: '#fff', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
            Retry
          </button>
        </div>
      );
    }
    return (
      <>
        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginBottom: 16, gap: 12 }}>
          {stocksLastUpdated && (
            <span style={{ fontSize: 12, color: '#9ca3af' }}>
              Updated: {stocksLastUpdated.toLocaleTimeString()}
            </span>
          )}
          <button
            onClick={fetchStockData}
            disabled={stocksLoading}
            style={{
              padding: '6px 14px',
              backgroundColor: stocksLoading ? '#e5e7eb' : '#3b82f6',
              color: stocksLoading ? '#9ca3af' : '#ffffff',
              border: 'none',
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 600,
              cursor: stocksLoading ? 'not-allowed' : 'pointer',
            }}
          >
            {stocksLoading ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
        <div style={{ marginBottom: 20 }}>
          <StocksTable stocks={stocks} />
        </div>
      </>
    );
  };

  return (
    <Layout>
      {/* Tab bar */}
      <div style={tabBarStyle}>
        {tabs.map((t) => (
          <button key={t.key} style={tabStyle(t.key)} onClick={() => setActiveTab(t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === 'sectors' ? renderSectorsTab() : renderStocksTab()}

      {/* Disclaimer */}
      <div style={{ textAlign: 'center', padding: '20px 0', fontSize: 12, color: '#9ca3af' }}>
        For informational purposes only. Not financial advice. Data from Yahoo Finance.
      </div>
    </Layout>
  );
}

export default App;
