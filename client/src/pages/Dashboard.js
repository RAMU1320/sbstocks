import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatPercent, colorClass } from '../utils/format';
import TradeModal from '../components/TradeModal';
import Toast from '../components/Toast';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
  const { user } = useAuth();
  const [portfolio, setPortfolio] = useState(null);
  const [popular, setPopular] = useState([]);
  const [selectedStock, setSelectedStock] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      axios.get('/api/portfolio'),
      axios.get('/api/stocks/popular')
    ]).then(([p, s]) => {
      setPortfolio(p.data);
      setPopular(s.data.slice(0, 6));
    }).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    // Load chart data for AAPL as market overview
    axios.get('/api/stocks/AAPL/history?days=30').then(r => setChartData(r.data));
  }, []);

  const totalInvested = portfolio?.holdings?.reduce((sum, h) => sum + h.avgBuyPrice * h.quantity, 0) || 0;
  const holdingCount = portfolio?.holdings?.length || 0;

  if (loading) return <div className="page"><div className="spinner" /></div>;

  return (
    <div className="page">
      <div className="page-header">
        <h1>Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
        <p>Here's your portfolio at a glance</p>
      </div>

      <div className="grid-4" style={{ marginBottom: '2rem' }}>
        <div className="stat-card">
          <div className="stat-label">Available Cash</div>
          <div className="stat-value positive">{formatCurrency(user?.balance || 0)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Invested</div>
          <div className="stat-value">{formatCurrency(totalInvested)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Value</div>
          <div className="stat-value">{formatCurrency((user?.balance || 0) + totalInvested)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Positions</div>
          <div className="stat-value">{holdingCount}</div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: '2rem' }}>
        <div className="card">
          <h3 style={{ marginBottom: '1rem', fontSize: '1rem', fontWeight: 600 }}>Market Overview — AAPL (30 days)</h3>
          <div className="chart-container" style={{ height: 180 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00c896" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#00c896" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" hide />
                <YAxis domain={['auto', 'auto']} hide />
                <Tooltip
                  contentStyle={{ background: '#161b22', border: '1px solid #30363d', borderRadius: 8, fontSize: 13 }}
                  formatter={v => [formatCurrency(v), 'Price']}
                />
                <Area type="monotone" dataKey="close" stroke="#00c896" fill="url(#g)" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: '1rem', fontSize: '1rem', fontWeight: 600 }}>Your holdings</h3>
          {holdingCount === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem 0', fontSize: '0.9rem' }}>
              No positions yet. Head to Markets to start trading.
            </div>
          ) : (
            portfolio.holdings.slice(0, 4).map(h => (
              <div key={h.symbol} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{h.symbol}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{h.quantity} shares</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 600 }}>{formatCurrency(h.avgBuyPrice * h.quantity)}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>avg {formatCurrency(h.avgBuyPrice)}</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: '1rem', fontSize: '1rem', fontWeight: 600 }}>Trending stocks</h3>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Symbol</th>
                <th>Price</th>
                <th>Change</th>
                <th>Volume</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {popular.map(s => (
                <tr key={s.symbol}>
                  <td>
                    <div className="stock-symbol">{s.symbol}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{s.name}</div>
                  </td>
                  <td style={{ fontWeight: 600 }}>{formatCurrency(s.price)}</td>
                  <td className={colorClass(s.change)}>
                    {s.change >= 0 ? '+' : ''}{formatCurrency(s.change)} ({formatPercent(s.changePercent)})
                  </td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{(s.volume / 1e6).toFixed(1)}M</td>
                  <td>
                    <button className="btn btn-primary btn-sm" onClick={() => setSelectedStock(s)}>Trade</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedStock && (
        <TradeModal stock={selectedStock} onClose={() => setSelectedStock(null)}
          onSuccess={msg => { setToast({ message: msg, type: 'success' }); setSelectedStock(null); }} />
      )}
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </div>
  );
}
