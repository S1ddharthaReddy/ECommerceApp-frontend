import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { z } from 'zod';
import { getAddressById } from '../../api/addresses.api';
import { requestCancellation } from '../../api/cancellations.api';
import { getOrderById } from '../../api/orders.api';
import { getPaymentByOrderId, processPayment } from '../../api/payments.api';
import { getProducts } from '../../api/products.api';
import { Button } from '../../components/common/Button';
import { QueryState } from '../../components/common/QueryState';
import { Badge, Card, Details, Empty, PageHeader } from '../../components/common/ui';
import { SchemaForm } from '../../components/forms/SchemaForm';
import { useAction } from '../../hooks/useAction';
import { useAuth } from '../../hooks/useAuth';
import type { Order } from '../../types/models';
import { saveCancellation, savedCancellations } from '../../utils/cancellations';
import { formatDate, formatMoney } from '../../utils/format';

const methods = { CreditCard: 'Credit card', DebitCard: 'Debit card', PayPal: 'PayPal', COD: 'Cash on delivery' };

function PaymentPanel({ order }: { order: Order }) {
  const { session, isCustomer } = useAuth();
  const [method, setMethod] = useState('CreditCard');
  const payment = useQuery({ queryKey: ['payment', order.Id], queryFn: () => getPaymentByOrderId(order.Id) });
  const pay = useAction(processPayment);

  return (
    <Card>
      <h2 className="mb-3 font-semibold">Payment</h2>
      <QueryState query={payment}>
        {(p) => {
          const canPay = isCustomer && order.OrderStatus === 'Pending' && (!p || p.Status === 'Failed');
          return (
            <div className="space-y-3">
              {p ? (
                <Details rows={[
                  ['Status', <Badge value={p.Status} />],
                  ['Method', p.PaymentMethod],
                  ['Amount', formatMoney(p.Amount)],
                  ['Transaction', p.TransactionId ?? '—'],
                ]} />
              ) : <p className="text-sm text-muted">No payment has been made.</p>}
              {p?.Status === 'Pending' && <p className="text-sm text-muted">This payment is not confirmed yet.</p>}
              {canPay && (
                <>
                  <select aria-label="Payment method" value={method} onChange={(e) => setMethod(e.target.value)}
                    className="h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm">
                    {Object.entries(methods).map(([v, label]) => <option key={v} value={v}>{label}</option>)}
                  </select>
                  <Button className="w-full" loading={pay.isPending}
                    onClick={() => pay.mutate({ CustomerId: session!.customerId, OrderId: order.Id, PaymentMethod: method, Amount: order.TotalAmount })}>
                    {p ? 'Retry payment' : 'Pay'} {formatMoney(order.TotalAmount)}
                  </Button>
                </>
              )}
            </div>
          );
        }}
      </QueryState>
    </Card>
  );
}

function CancellationPanel({ order }: { order: Order }) {
  const me = useAuth().session!.customerId;
  const existing = savedCancellations(me).find((c) => c.orderId === order.Id);
  const request = useAction(
    (v: { Reason: string }) => requestCancellation({ CustomerId: me, OrderId: order.Id, ...v }),
    'Cancellation requested', (c) => saveCancellation(me, c.Id, order.Id));

  if (existing) {
    return <Card><p className="text-sm">Cancellation request #{existing.id} was submitted. <Link to="/cancellations" className="text-accent underline">Check its status</Link></p></Card>;
  }
  if (order.OrderStatus !== 'Processing') return null;
  return (
    <Card>
      <h2 className="mb-3 font-semibold">Cancel this order</h2>
      <SchemaForm schema={z.object({ Reason: z.string().trim().min(1, 'Tell us why').max(500) })}
        fields={[{ name: 'Reason', label: 'Reason', type: 'textarea' }]}
        submitLabel="Request cancellation" pending={request.isPending} onSubmit={(v) => request.mutate(v)} />
    </Card>
  );
}

function AddressBlock({ id, title }: { id: number; title: string }) {
  const address = useQuery({ queryKey: ['address', id], queryFn: () => getAddressById(id) });
  const a = address.data;
  return (
    <Card className="text-sm">
      <h2 className="mb-2 font-semibold">{title}</h2>
      {a ? <p className="text-muted">{a.AddressLine1}, {a.AddressLine2}<br />{a.City}, {a.State} {a.PostalCode}<br />{a.Country}</p>
        : <p className="text-muted">{address.isError ? 'This address is no longer available.' : 'Loading…'}</p>}
    </Card>
  );
}

export function OrderDetailsPage() {
  const id = Number(useParams().id);
  const { session, isCustomer } = useAuth();
  const order = useQuery({ queryKey: ['order', id], queryFn: () => getOrderById(id) });
  const products = useQuery({ queryKey: ['products'], queryFn: getProducts });
  const name = (productId: number) => products.data?.find((p) => p.Id === productId)?.Name ?? `Product #${productId}`;

  return (
    <QueryState query={order}>
      {(o) => o.CustomerId !== session!.customerId && isCustomer ? <Empty>Order not found.</Empty> : (
        <>
          <PageHeader title={o.OrderNumber}><Badge value={o.OrderStatus} /></PageHeader>
          <p className="-mt-4 mb-6 text-sm text-muted">Placed {formatDate(o.OrderDate)}</p>
          <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
            <div className="space-y-6">
              <Card>
                <ul className="divide-y divide-line text-sm">
                  {o.OrderItems.map((i) => (
                    <li key={i.Id} className="flex justify-between gap-4 py-3">
                      <span>
                        <Link to={`/products/${i.ProductId}`} className="font-medium hover:underline">{name(i.ProductId)}</Link>
                        <span className="text-muted"> × {i.Quantity}</span>
                        {o.OrderStatus === 'Delivered' && <Link to={`/products/${i.ProductId}`} className="ml-3 text-accent underline">Review</Link>}
                      </span>
                      <span>{formatMoney(i.TotalPrice)}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 border-t border-line">
                  <Details rows={[
                    ['Subtotal', formatMoney(o.TotalBaseAmount)],
                    ['Discount', `−${formatMoney(o.TotalDiscountAmount)}`],
                    ['Shipping', formatMoney(o.ShippingCost)],
                    ['Total', <strong>{formatMoney(o.TotalAmount)}</strong>],
                  ]} />
                </div>
              </Card>
              <div className="grid gap-4 sm:grid-cols-2">
                <AddressBlock id={o.ShippingAddressId} title="Shipping address" />
                <AddressBlock id={o.BillingAddressId} title="Billing address" />
              </div>
            </div>
            <div className="space-y-6">
              <PaymentPanel order={o} />
              {isCustomer && <CancellationPanel order={o} />}
            </div>
          </div>
        </>
      )}
    </QueryState>
  );
}
