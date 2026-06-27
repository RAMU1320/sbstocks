const router = require('express').Router();
const axios = require('axios');

// Mock stock data for demo (fallback when no API key)
const MOCK_STOCKS = {
  AAPL: { symbol: 'AAPL', name: 'Apple Inc.', price: 189.30, change: 2.15, changePercent: 1.15, volume: 54320000, marketCap: '2.94T', high: 190.05, low: 187.45, open: 187.80 },
  MSFT: { symbol: 'MSFT', name: 'Microsoft Corp.', price: 415.10, change: -1.30, changePercent: -0.31, volume: 21500000, marketCap: '3.08T', high: 417.20, low: 413.50, open: 416.80 },
  GOOGL: { symbol: 'GOOGL', name: 'Alphabet Inc.', price: 175.50, change: 3.20, changePercent: 1.86, volume: 23400000, marketCap: '2.19T', high: 176.30, low: 173.10, open: 173.50 },
  AMZN: { symbol: 'AMZN', name: 'Amazon.com Inc.', price: 193.60, change: 1.90, changePercent: 0.99, volume: 31200000, marketCap: '2.01T', high: 194.80, low: 191.20, open: 192.00 },
  TSLA: { symbol: 'TSLA', name: 'Tesla Inc.', price: 248.50, change: -5.70, changePercent: -2.24, volume: 87600000, marketCap: '791B', high: 255.10, low: 246.30, open: 254.20 },
  NVDA: { symbol: 'NVDA', name: 'NVIDIA Corp.', price: 875.40, change: 18.30, changePercent: 2.13, volume: 43100000, marketCap: '2.16T', high: 880.00, low: 858.50, open: 860.00 },
  META: { symbol: 'META', name: 'Meta Platforms Inc.', price: 503.20, change: 7.80, changePercent: 1.57, volume: 17800000, marketCap: '1.28T', high: 505.40, low: 496.10, open: 497.00 },
  NFLX: { symbol: 'NFLX', name: 'Netflix Inc.', price: 632.90, change: -3.40, changePercent: -0.53, volume: 5200000, marketCap: '272B', high: 638.20, low: 629.10, open: 636.50 },
  JPM: { symbol: 'JPM', name: 'JPMorgan Chase', price: 201.30, change: 0.90, changePercent: 0.45, volume: 8900000, marketCap: '579B', high: 202.10, low: 199.80, open: 200.50 },
  V: { symbol: 'V', name: 'Visa Inc.', price: 279.60, change: 1.40, changePercent: 0.50, volume: 6100000, marketCap: '573B', high: 280.50, low: 277.90, open: 278.30 }
};

// Add slight randomness to simulate live prices
function livePrice(stock) {
  const variance = (Math.random() - 0.5) * 2;
  const price = parseFloat((stock.price + variance).toFixed(2));
  const change = parseFloat((stock.change + variance).toFixed(2));
  const changePercent = parseFloat(((change / price) * 100).toFixed(2));
  return { ...stock, price, change, changePercent };
}

// Search stocks
router.get('/search', async (req, res) => {
  const { q } = req.query;
  if (!q) return res.json([]);
  const query = q.toUpperCase();
  const results = Object.values(MOCK_STOCKS)
    .filter(s => s.symbol.includes(query) || s.name.toUpperCase().includes(query))
    .map(livePrice);
  res.json(results);
});

// Get popular stocks
router.get('/popular', (req, res) => {
  const stocks = Object.values(MOCK_STOCKS).map(livePrice);
  res.json(stocks);
});

// Get single stock
router.get('/:symbol', (req, res) => {
  const symbol = req.params.symbol.toUpperCase();
  const stock = MOCK_STOCKS[symbol];
  if (!stock) return res.status(404).json({ message: 'Stock not found' });
  res.json(livePrice(stock));
});

// Get historical chart data (mock)
router.get('/:symbol/history', (req, res) => {
  const symbol = req.params.symbol.toUpperCase();
  const stock = MOCK_STOCKS[symbol];
  if (!stock) return res.status(404).json({ message: 'Stock not found' });

  const days = parseInt(req.query.days) || 30;
  const history = [];
  let price = stock.price * 0.85;
  const now = new Date();
  for (let i = days; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    price = parseFloat((price * (1 + (Math.random() - 0.48) * 0.03)).toFixed(2));
    history.push({ date: date.toISOString().split('T')[0], close: price });
  }
  res.json(history);
});

module.exports = router;
