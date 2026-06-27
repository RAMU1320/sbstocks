export const formatCurrency = (n) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);

export const formatPercent = (n) =>
  `${n >= 0 ? '+' : ''}${n.toFixed(2)}%`;

export const formatNumber = (n) =>
  new Intl.NumberFormat('en-US').format(n);

export const colorClass = (n) => (n >= 0 ? 'positive' : 'negative');
