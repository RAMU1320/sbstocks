import { useState } from 'react';
import axios from 'axios';
import { formatCurrency, colorClass, formatPercent } from '../utils/format';
import { useAuth } from '../context/AuthContext';

export default function TradeModal({ stock, onClose, onSuccess }) {
  const { user, updateBalance } = useAuth();
  const [type, setType] = useState('BUY');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const total = (quantity * stock.price).toFixed(2);
  const maxBuy = Math.floor(user.balance / stock.price);

  const handleTrade = async () => {
    setError('');
    if (quantity < 1) return setError('Quantity must be at least 1');
    setLoading(true);
    try {
      const endpoint = type === 'BUY' ? '/api/portfolio/buy' : '/api/portfolio/sell';
      const { data } = await axios.post(endpoint, {
        symbol: stock.symbol, name: stock.name, quantity: parseInt(quantity), price: stock.price
      });
      updateBalance(data.balance);
      onSuccess(`${type === 'BUY' ? 'Bought' : 'Sold'} ${quantity} share(s) of ${stock.symbol} for ${formatCurrency(total)}`);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Trade failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <div>
            <h2>{stock.symbol}</h2>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{stock.name}</div>
          </div>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div style={{ background: 'var(--bg)', borderRadius: 10, padding: '1rem', marginBottom: '1.25rem' }}>
          <div style={{ fontSize: '1.75rem', fontWeight: 700, fontFamily: 'Space Grotesk' }}>
            {formatCurrency(stock.price)}
          </div>
          <div className={colorClass(stock.change)} style={{ fontSize: '0.9rem', marginTop: 4 }}>
            {stock.change >= 0 ? '+' : ''}{formatCurrency(stock.change)} ({formatPercent(stock.changePercent)})
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, marginBottom: '1.25rem' }}>
          {['BUY', 'SELL'].map(t => (
            <button key={t} onClick={() => setType(t)}
              className={`btn ${type === t ? (t === 'BUY' ? 'btn-primary' : 'btn-danger') : 'btn-outline'}`}
              style={{ flex: 1 }}>{t}</button>
          ))}
        </div>

        <div className="form-group">
          <label>Quantity</label>
          <input type="number" min="1" value={quantity} onChange={e => setQuantity(e.target.value)} />
          {type === 'BUY' && (
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>
              Max you can buy: <strong style={{ color: 'var(--text-secondary)' }}>{maxBuy} shares</strong>
            </div>
          )}
        </div>

        <div style={{ background: 'var(--bg)', borderRadius: 10, padding: '1rem', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: 6 }}>
            <span>{quantity} × {formatCurrency(stock.price)}</span>
            <span>{formatCurrency(total)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600 }}>
            <span>Total</span>
            <span style={{ fontFamily: 'Space Grotesk', fontSize: '1.1rem' }}>{formatCurrency(total)}</span>
          </div>
        </div>

        {error && <div className="error-msg">{error}</div>}

        <button className={`btn ${type === 'BUY' ? 'btn-primary' : 'btn-danger'}`}
          style={{ width: '100%' }} onClick={handleTrade} disabled={loading}>
          {loading ? 'Processing…' : `${type} ${stock.symbol}`}
        </button>

        <div style={{ marginTop: '0.75rem', fontSize: '0.78rem', color: 'var(--text-muted)', textAlign: 'center' }}>
          Available balance: {formatCurrency(user.balance)}
        </div>
      </div>
    </div>
  );
}
