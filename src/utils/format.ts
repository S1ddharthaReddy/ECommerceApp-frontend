const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: import.meta.env.VITE_CURRENCY || 'USD' });
export const formatMoney = (value: number) => money.format(value);

/** The API stores UTC but SQL Server dates come back without a zone marker. */
export function formatDate(value: string | null | undefined) {
  if (!value) return '—';
  const date = new Date(/(Z|[+-]\d\d:\d\d)$/.test(value) ? value : `${value}Z`);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString(undefined, { dateStyle: 'medium' });
}

export const salePrice = (p: { Price: number; DiscountPercentage: number }) =>
  p.Price * (1 - p.DiscountPercentage / 100);
