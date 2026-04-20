import { CURRENCIES } from './constants';

/**
 * Format a number as currency string.
 * @param {number} amount
 * @param {string} currencyCode - e.g. 'USD'
 * @returns {string} e.g. '$1,234.56'
 */
export function formatCurrency(amount = 0, currencyCode = 'USD') {
  const currency = CURRENCIES.find(c => c.code === currencyCode);
  const symbol = currency?.symbol ?? '$';
  const formatted = Math.abs(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${symbol}${formatted}`;
}

/**
 * Format a short currency (no decimals for large numbers).
 */
export function formatCurrencyShort(amount = 0, currencyCode = 'USD') {
  const currency = CURRENCIES.find(c => c.code === currencyCode);
  const symbol = currency?.symbol ?? '$';
  if (amount >= 1_000_000) return `${symbol}${(amount / 1_000_000).toFixed(1)}M`;
  if (amount >= 1_000)     return `${symbol}${(amount / 1_000).toFixed(1)}K`;
  return `${symbol}${amount.toFixed(0)}`;
}

/**
 * Calculate budget percentage used.
 */
export function getBudgetPercentage(spent = 0, total = 0) {
  if (!total) return 0;
  return Math.min(100, Math.round((spent / total) * 100));
}

/**
 * Get progress bar color class based on usage %.
 */
export function getBudgetColor(pct) {
  if (pct >= 90) return '#f43f5e';   // rose — danger
  if (pct >= 70) return '#f59e0b';   // amber — warning
  return '#14b8a6';                   // teal — safe
}

/**
 * Sum expenses by category.
 * @param {Array} expenses
 * @returns {Object} { category: total, ... }
 */
export function sumByCategory(expenses = []) {
  return expenses.reduce((acc, exp) => {
    const cat = exp.category || 'other';
    acc[cat] = (acc[cat] ?? 0) + (exp.amount ?? 0);
    return acc;
  }, {});
}

/**
 * Total expenses array.
 */
export function totalExpenses(expenses = []) {
  return expenses.reduce((sum, e) => sum + (e.amount ?? 0), 0);
}
