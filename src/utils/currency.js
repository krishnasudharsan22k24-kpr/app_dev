/**
 * Formats a numeric value as Indian Rupee (INR) currency.
 */
export function formatINR(amount, options = {}) {
  const { showDecimals = false, fallback = '₹0' } = options;
  const numericValue = Number(amount);

  if (!Number.isFinite(numericValue)) {
    return fallback;
  }

  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: showDecimals ? 2 : 0,
      maximumFractionDigits: showDecimals ? 2 : 0,
    }).format(numericValue);
  } catch {
    const fixed = showDecimals
      ? numericValue.toFixed(2)
      : Math.round(numericValue).toString();
    return `₹${fixed}`;
  }
}
