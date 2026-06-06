/**
 * Format a number as USD currency.
 */
export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount || 0);
}

/**
 * Format a date string to a readable format.
 */
export function formatDate(dateStr, options = {}) {
  if (!dateStr) return '—';
  const defaults = { month: 'short', day: 'numeric', year: 'numeric' };
  return new Date(dateStr).toLocaleDateString('en-US', { ...defaults, ...options });
}

/**
 * Generate a sequential invoice number.
 */
export function generateInvoiceNumber(prefix = 'INV', count = 0) {
  const num = String(count + 1).padStart(4, '0');
  return `${prefix}-${num}`;
}

/**
 * Download a Blob as a file.
 */
export function downloadBlob(blob, filename) {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
}
