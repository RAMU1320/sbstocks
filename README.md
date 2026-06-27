# SB Stocks 📈

A full-stack paper trading web app where users practice stock market trading using **$100,000 in virtual funds** — no real money, all the learning.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js, Recharts, React Router |
| Backend | Node.js, Express.js |
| Database | MongoDB (Mongoose ODM) |
| Auth | JWT + bcryptjs |
| Styling | Custom CSS (no framework dependency) |

## Features

- **User Registration & Login** — secure JWT authentication with hashed passwords
- **$100,000 Virtual Funds** — every new user starts with paper money to trade
- **Live Stock Prices** — 10 major US stocks with simulated real-time price movement
- **Buy & Sell Stocks** — full paper trading with instant balance updates
- **Portfolio Dashboard** — holdings, P&L tracking, allocation pie chart
- **Price Charts** — 7D / 30D / 90D historical charts with area graph
- **Transaction History** — full record of all buys and sells with filters
- **Stock Search** — search by symbol or company name

## Getting Started

### Prerequisites
- Node.js v16+
- MongoDB (local or MongoDB Atlas)

### Installation

```bash
# Clone the repo
git clone https://github.com/your-username/sbstocks.git
cd sbstocks

# Install all dependencies
npm run install:all

# Configure environment
cp server/.env.example server/.env
# Edit server/.env with your MongoDB URI and JWT secret
```

### Running the App

```bash
# Run both client and server together
npm install  # installs concurrently
npm run dev
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

### Environment Variables (`server/.env`)

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/sbstocks
JWT_SECRET=your_secure_secret_here
CLIENT_URL=http://localhost:3000
```

## Project Structure

```
sbstocks/
├── client/                  # React frontend
│   └── src/
│       ├── components/      # Navbar, TradeModal, Toast
│       ├── context/         # AuthContext (global state)
│       ├── pages/           # Dashboard, Markets, Portfolio, Transactions
│       ├── utils/           # Currency/number formatters
│       └── index.css        # Global design system
│
├── server/                  # Node.js backend
│   ├── models/              # User, Portfolio (Mongoose schemas)
│   ├── routes/              # /auth, /stocks, /portfolio
│   ├── middleware/          # JWT auth guard
│   └── index.js             # Express app entry
│
└── README.md
```

## API Endpoints

### Auth
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get current user |

### Stocks
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/stocks/popular` | Get top stocks |
| GET | `/api/stocks/search?q=` | Search stocks |
| GET | `/api/stocks/:symbol` | Get single stock |
| GET | `/api/stocks/:symbol/history` | Get price history |

### Portfolio
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/portfolio` | Get user portfolio |
| POST | `/api/portfolio/buy` | Buy shares |
| POST | `/api/portfolio/sell` | Sell shares |
| GET | `/api/portfolio/transactions` | Get trade history |

## Screenshots

> Add screenshots of Dashboard, Markets, and Portfolio pages here.

## Future Improvements

- Real-time prices via WebSocket (Finnhub / Alpaca API)
- Watchlist feature
- Performance analytics with charts over time
- Leaderboard for competing with other users
- Price alerts and notifications

## License

MIT
