// Hearthhold formatting: every number and date the site shows goes through
// these helpers, so "$6,970.00" looks the same on the dashboard and in Reports.

const moneyFmt = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function money(amount) {
  return moneyFmt.format(amount);
}

export function moneySigned(amount) {
  return (amount < 0 ? '−' : '+') + moneyFmt.format(Math.abs(amount));
}

export function wholeMoney(amount) {
  return moneyFmt.format(amount).replace(/\.00$/, '');
}

export function pct(value) {
  return `${Math.round(value)}%`;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const MONTH_SHORT = MONTH_NAMES.map((m) => m.slice(0, 3));

// "2026-11-14" -> "Sat, Nov 14"
export function shortDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const weekday = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][
    new Date(Date.UTC(y, m - 1, d)).getUTCDay()
  ];
  return `${weekday}, ${MONTH_SHORT[m - 1]} ${d}`;
}

// "2026-11-14" -> "November 14, 2026", for the transaction detail line.
export function longDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${MONTH_NAMES[m - 1]} ${d}, ${y}`;
}

// "2026-11" -> "November 2026"
export function monthLabel(ym) {
  const [y, m] = ym.split('-').map(Number);
  return `${MONTH_NAMES[m - 1]} ${y}`;
}

// Escape text before it is interpolated into HTML, so a description typed
// into the add-transaction form can never break the page.
export function esc(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
