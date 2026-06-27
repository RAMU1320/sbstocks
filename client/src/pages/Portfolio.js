import { useState, useEffect } from 'react';
import axios from 'axios';
import { formatCurrency, colorClass } from '../utils/format';
import TradeModal from '../components/TradeModal';
import Toast from '../components/Toast';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const COLORS = ['#00c896', '#0088fe', '#ff6b6b', '#ffd93d', '#a78bfa', '#fb923c', '#34d399', '#60a5fa'];

export default function Portfolio() {
  const [portfolio, setPortfolio] = useState(null);
  const [liveStocks, setLiveStocks] = useState({});
  const [tradeStock, setTradeStock] = useState(null);
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/portfolio').then(r => {
      setPortfolio(r.data);
      // Fetch live prices for all holdings
      r.data.holdings.forEach(h => {
        axios.get(`/api/stocks/${h.symbol}`).then(s => {
          setLiveStocks(prev => ({ ...prev, [h.symbol]: s.data }));
        });
      });
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page"><div className="spinner" /></div>;

  const holdings = portfolio?.holdings || [];
  const pieData = holdings.map(h => ({
    name: h.symbol,
    value: parseFloat((h.avgBuyPrice * h.quantity).toFixed(2))
  }));

  const totalInvested = holdings.reduce((s, h) => s + h.avgBuyPrice * h.quantity, 0);
  const totalCurrentValue = holdings.reduce((s, h) => {
    const live = liveStocks[h.symbol];
    return s + (live ? live.price * h.quantity : h.avgBuyPrice * h.quantity);
  }, 0);
  const totalPL = totalCurrentValue - totalInvested;

  return (
    <div className="page">
      <div className="page-header">
        <h1>Portfolio</h1>
        <p>Your current positions and performance</p>
      </div>

      <div className="grid-3" style={{ marginBottom: '2rem' }}>
        <div className="stat-card">
          <div className="stat-label">Total invested</div>
          <div className="stat-value">{formatCurrency(totalInvested)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Current value</div>
          <div className="stat-value">{formatCurrency(totalCurrentValue)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Unrealised P&L</div>
          <div className={`stat-value ${colorClass(totalPL)}`}>{totalPL >= 0 ? '+' : ''}{formatCurrency(totalPL)}</div>
        </div>
      </div>

      {holdings.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>📊</div>
          <h3 style={{ marginBottom: '0.5rem' }}>No positions yet</h3>
          <p style={{ color: 'var(--text-secondary)' }}>Go to Markets to start building your portfolio</p>
        </div>
      ) : (
        <div className="grid-2">
          <div className="card">
            <h3 style={{ marginBottom: '1rem', fontSize: '1rem', fontWeight: 600 }}>Allocation</h3>
            <div style={{ height: 260 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={3} dataKey="value">
                    {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={v => formatCurrency(v)} contentStyle={{ background: '#161b22', border: '1px solid #30363d', borderRadius: 8, fontSize: 13 }} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card" style={{ padding: 0 }}>
            <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border)' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Positions</h3>
            </div>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Stock</th>
                    <th>Qty</th>
                    <th>Avg cost</th>
                    <th>Current</th>
                    <th>P&L</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {holdings.map(h => {
                    const live = liveStocks[h.symbol];
                    const currentPrice = live?.price || h.avgBuyPrice;
                    const pl = (currentPrice - h.avgBuyPrice) * h.quantity;
                    return (
                      <tr key={h.symbol}>
                        <td>
                          <div style={{ fontWeight: 700 }}>{h.symbol}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{h.name}</div>
                        </td>
                        <td>{h.quantity}</td>
                        <td>{formatCurrency(h.avgBuyPrice)}</td>
                        <td style={{ fontWeight: 600 }}>{formatCurrency(currentPrice)}</td>
                        <td className={colorClass(pl)}>
                          <div>{pl >= 0 ? '+' : ''}{formatCurrency(pl)}</div>
                        </td>
                        <td>
                          <button className="btn btn-outline btn-sm" onClick={() => setTradeStock(live || { ...h, price: h.avgBuyPrice, change: 0, changePercent: 0 })}>
                            Trade
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tradeStock && (
        <TradeModal stock={tradeStock} onClose={() => setTradeStock(null)}
          onSuccess={msg => { setToast({ message: msg, type: 'success' }); setTradeStock(null); }} />
      )}
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </div>
  );
}
