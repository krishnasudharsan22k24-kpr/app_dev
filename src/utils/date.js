/**
 * Formats a Date object, timestamp, or ISO string for display in en-IN locale.
 */
export function formatDate(value, options = {}) {
  if (!value) {
    return '';
  }

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const {
    day = '2-digit',
    month = 'short',
    year = 'numeric',
  } = options;

  try {
    return date.toLocaleDateString('en-IN', { day, month, year });
  } catch {
    return date.toISOString().split('T')[0];
  }
}

/**
 * Returns today's date in ISO YYYY-MM-DD format for local SQLite storage.
 */
export function getTodayISO() {
  return new Date().toISOString().split('T')[0];
}
