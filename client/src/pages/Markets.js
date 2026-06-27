import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { formatCurrency, formatPercent, colorClass } from '../utils/format';
import TradeModal from '../components/TradeModal';
import Toast from '../components/Toast';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function Markets() {
  const [stocks, setStocks] = useState([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [tradeStock, setTradeStock] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [chartDays, setChartDays] = useState(30);
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/stocks/popular').then(r => { setStocks(r.data); setLoading(false); });
  }, []);

  useEffect(() => {
    if (search.trim().length > 0) {
      const t = setTimeout(() => {
        axios.get(`/api/stocks/search?q=${search}`).then(r => setStocks(r.data));
      }, 300);
      return () => clearTimeout(t);
    } else {
      axios.get('/api/stocks/popular').then(r => setStocks(r.data));
    }
  }, [search]);

  const loadChart = useCallback((symbol, days) => {
    axios.get(`/api/stocks/${symbol}/history?days=${days}`).then(r => setChartData(r.data));
  }, []);

  const selectStock = (stock) => {
    setSelected(stock);
    loadChart(stock.symbol, chartDays);
  };

  const changeChartDays = (days) => {
    setChartDays(days);
    if (selected) loadChart(selected.symbol, days);
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>Markets</h1>
        <p>Search and trade US stocks with virtual funds</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 1.5fr' : '1fr', gap: '1.5rem' }}>
        <div>
          <div className="search-bar">
            <span className="search-icon">🔍</span>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by symbol or name…" />
            {search && <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }} onClick={() => setSearch('')}>×</button>}
          </div>

          <div className="card" style={{ padding: 0 }}>
            {loading ? <div className="spinner" /> :
              stocks.length === 0 ? (
                <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No stocks found</div>
              ) : stocks.map(s => (
                <div key={s.symbol} className="stock-row" onClick={() => selectStock(s)}
                  style={{ background: selected?.symbol === s.symbol ? 'var(--bg-hover)' : '' }}>
                  <div>
                    <div className="stock-symbol">{s.symbol}</div>
                    <div className="stock-name">{s.name}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 600 }}>{formatCurrency(s.price)}</div>
                    <div className={colorClass(s.changePercent)} style={{ fontSize: '0.82rem' }}>
                      {formatPercent(s.changePercent)}
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>

        {selected && (
          <div>
            <div className="card" style={{ marginBottom: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <div>
                  <h2 style={{ fontSize: '1.5rem' }}>{selected.symbol}</h2>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{selected.name}</div>
                </div>
                <button className="btn btn-primary" onClick={() => setTradeStock(selected)}>Trade</button>
              </div>

              <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 4 }}>
                <span style={{ fontSize: '2rem', fontWeight: 700, fontFamily: 'Space Grotesk' }}>
                  {formatCurrency(selected.price)}
                </span>
                <span className={colorClass(selected.change)} style={{ fontWeight: 600 }}>
                  {selected.change >= 0 ? '+' : ''}{formatCurrency(selected.change)} ({formatPercent(selected.changePercent)})
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginTop: '1rem' }}>
                {[['Open', selected.open], ['High', selected.high], ['Low', selected.low]].map(([l, v]) => (
                  <div key={l} style={{ background: 'var(--bg)', borderRadius: 8, padding: '10px 12px' }}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 2 }}>{l}</div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{formatCurrency(v)}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <h3 style={{ fontSize: '0.95rem', fontWeight: 600 }}>Price history</h3>
                <div style={{ display: 'flex', gap: 4 }}>
                  {[7, 30, 90].map(d => (
                    <button key={d} onClick={() => changeChartDays(d)}
                      style={{ background: chartDays === d ? 'var(--accent)' : 'transparent', color: chartDays === d ? '#000' : 'var(--text-secondary)', border: '1px solid var(--border)', borderRadius: 6, padding: '4px 10px', fontSize: '0.8rem', cursor: 'pointer', fontWeight: 500 }}>
                      {d}D
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ height: 220 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#00c896" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#00c896" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="date" tick={{ fill: '#484f58', fontSize: 11 }} tickLine={false} axisLine={false} />
                    <YAxis domain={['auto', 'auto']} tick={{ fill: '#484f58', fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={v => `$${v}`} />
                    <Tooltip contentStyle={{ background: '#161b22', border: '1px solid #30363d', borderRadius: 8, fontSize: 12 }} formatter={v => [formatCurrency(v), 'Price']} />
                    <Area type="monotone" dataKey="close" stroke="#00c896" fill="url(#g2)" strokeWidth={2} dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </div>

      {tradeStock && (
        <TradeModal stock={tradeStock} onClose={() => setTradeStock(null)}
          onSuccess={msg => { setToast({ message: msg, type: 'success' }); setTradeStock(null); }} />
      )}
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </div>
  );
}
