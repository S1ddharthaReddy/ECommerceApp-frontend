// The API has no "my cancellations" endpoint, so IDs created here are remembered per browser.
const key = (customerId: number) => `ecommerce.cancellations.${customerId}`;

export function savedCancellations(customerId: number): { id: number; orderId: number }[] {
  try {
    const list = JSON.parse(localStorage.getItem(key(customerId)) ?? '[]');
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function saveCancellation(customerId: number, id: number, orderId: number) {
  const rest = savedCancellations(customerId).filter((c) => c.id !== id);
  localStorage.setItem(key(customerId), JSON.stringify([{ id, orderId }, ...rest]));
}
