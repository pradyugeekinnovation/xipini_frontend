export function formatINR(amount) {
  if (amount == null || Number.isNaN(Number(amount))) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount));
}

export function calcDiscountedPrice(price, discountPercent = 0) {
  const p = Number(price) || 0;
  const d = Number(discountPercent) || 0;
  if (d <= 0) return p;
  return Math.round(p - (p * d) / 100);
}

export function slugify(text = '') {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function generateId(prefix = 'ID') {
  return `${prefix}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
}
