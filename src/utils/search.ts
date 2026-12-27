export const matches = (term: string, ...values: (string | number | null | undefined)[]) =>
  values.join(' ').toLowerCase().includes(term.trim().toLowerCase());
