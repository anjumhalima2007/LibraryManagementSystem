export function todayISO() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60000);
  return local.toISOString().slice(0, 10);
}

export function addDaysISO(baseDateStr, days) {
  const date = baseDateStr ? new Date(`${baseDateStr}T00:00:00`) : new Date();
  date.setDate(date.getDate() + days);
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60000);
  return local.toISOString().slice(0, 10);
}

export function formatDate(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString.length === 10 ? `${isoString}T00:00:00` : isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function normalizeCurrencySymbol(symbol) {
  if (!symbol || /[^\x20-\x7E\u20B9]/.test(symbol) || symbol === '?') {
    return '\u20B9';
  }
  return symbol;
}

export function formatMoney(amount, symbol = '\u20B9') {
  const num = Number(amount ?? 0);
  return `${normalizeCurrencySymbol(symbol)}${num.toFixed(2)}`;
}

export function daysBetween(dueDateStr, returnDateStr) {
  if (!dueDateStr || !returnDateStr) return 0;
  const due = new Date(`${dueDateStr}T00:00:00`);
  const ret = new Date(`${returnDateStr}T00:00:00`);
  const diffMs = ret.getTime() - due.getTime();
  const diffDays = Math.floor(diffMs / 86400000);
  return Math.max(0, diffDays);
}
