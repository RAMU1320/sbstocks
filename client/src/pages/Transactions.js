import { useState, useEffect } from 'react';
import axios from 'axios';
import { formatCurrency } from '../utils/format';

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/portfolio/transactions').then(r => setTransactions(r.data)).finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'ALL' ? transactions : transactions.filter(t => t.type === filter);

  return (
    <div className="page">
      <div className="page-header">
        <h1>Transaction history</h1>
        <p>A record of all your trades</p>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: '1.5rem' }}>
        {['ALL', 'BUY', 'SELL'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-outline'}`}>
            {f}
          </button>
        ))}
      </div>

      <div className="card" style={{ padding: 0 }}>
        {loading ? <div className="spinner" /> :
          filtered.length === 0 ? (
            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              No transactions yet
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Type</th>
                    <th>Stock</th>
                    <th>Qty</th>
                    <th>Price</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((t, i) => (
                    <tr key={i}>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                        {new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </td>
                      <td>
                        <span className={`badge ${t.type === 'BUY' ? 'badge-green' : 'badge-red'}`}>
                          {t.type}
                        </span>
                      </td>
                      <td>
                        <div style={{ fontWeight: 700 }}>{t.symbol}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{t.name}</div>
                      </td>
                      <td>{t.quantity}</td>
                      <td>{formatCurrency(t.price)}</td>
                      <td style={{ fontWeight: 600 }}>
                        <span style={{ color: t.type === 'BUY' ? 'var(--red)' : 'var(--green)' }}>
                          {t.type === 'BUY' ? '-' : '+'}{formatCurrency(t.total)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </div>
    </div>
  );
}
