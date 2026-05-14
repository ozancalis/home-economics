export const currencyFormatter = new Intl.NumberFormat('tr-TR', {
  style: 'currency',
  currency: 'TRY',
  maximumFractionDigits: 0,
});

export const formatCurrency = (value: number): string => currencyFormatter.format(value);

export const formatPercent = (value: number): string =>
  `${new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 }).format(value)}%`;

