const router = require('express').Router();
const authMiddleware = require('../middleware/auth');
const Portfolio = require('../models/Portfolio');
const User = require('../models/User');

// Get portfolio
router.get('/', authMiddleware, async (req, res) => {
  try {
    const portfolio = await Portfolio.findOne({ user: req.user._id });
    if (!portfolio) return res.status(404).json({ message: 'Portfolio not found' });
    res.json(portfolio);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Buy stock
router.post('/buy', authMiddleware, async (req, res) => {
  try {
    const { symbol, name, quantity, price } = req.body;
    if (!symbol || !quantity || !price) return res.status(400).json({ message: 'Missing fields' });

    const total = parseFloat((quantity * price).toFixed(2));
    const user = await User.findById(req.user._id);

    if (user.balance < total)
      return res.status(400).json({ message: 'Insufficient funds' });

    user.balance = parseFloat((user.balance - total).toFixed(2));
    await user.save();

    let portfolio = await Portfolio.findOne({ user: req.user._id });
    const holding = portfolio.holdings.find(h => h.symbol === symbol.toUpperCase());

    if (holding) {
      const totalQty = holding.quantity + quantity;
      holding.avgBuyPrice = parseFloat(((holding.avgBuyPrice * holding.quantity + price * quantity) / totalQty).toFixed(2));
      holding.quantity = totalQty;
    } else {
      portfolio.holdings.push({ symbol: symbol.toUpperCase(), name, quantity, avgBuyPrice: price });
    }

    portfolio.transactions.unshift({ symbol: symbol.toUpperCase(), name, type: 'BUY', quantity, price, total });
    portfolio.updatedAt = new Date();
    await portfolio.save();

    res.json({ message: 'Stock purchased', balance: user.balance, portfolio });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Sell stock
router.post('/sell', authMiddleware, async (req, res) => {
  try {
    const { symbol, quantity, price } = req.body;
    if (!symbol || !quantity || !price) return res.status(400).json({ message: 'Missing fields' });

    const portfolio = await Portfolio.findOne({ user: req.user._id });
    const holdingIdx = portfolio.holdings.findIndex(h => h.symbol === symbol.toUpperCase());

    if (holdingIdx === -1) return res.status(400).json({ message: 'You do not own this stock' });
    const holding = portfolio.holdings[holdingIdx];
    if (holding.quantity < quantity) return res.status(400).json({ message: 'Not enough shares' });

    const total = parseFloat((quantity * price).toFixed(2));
    const user = await User.findById(req.user._id);
    user.balance = parseFloat((user.balance + total).toFixed(2));
    await user.save();

    holding.quantity -= quantity;
    if (holding.quantity === 0) portfolio.holdings.splice(holdingIdx, 1);

    portfolio.transactions.unshift({ symbol: symbol.toUpperCase(), name: holding.name, type: 'SELL', quantity, price, total });
    portfolio.updatedAt = new Date();
    await portfolio.save();

    res.json({ message: 'Stock sold', balance: user.balance, portfolio });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get transaction history
router.get('/transactions', authMiddleware, async (req, res) => {
  try {
    const portfolio = await Portfolio.findOne({ user: req.user._id });
    res.json(portfolio ? portfolio.transactions : []);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
