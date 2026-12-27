import { useQuery } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import { completeCodPayment, getPaymentById, getPaymentByOrderId, updatePaymentStatus } from '../../api/payments.api';
import { Button } from '../../components/common/Button';
import { ConfirmButton } from '../../components/common/ConfirmButton';
import { QueryState } from '../../components/common/QueryState';
import { Badge, Card, Details, Empty, PageHeader } from '../../components/common/ui';
import { SchemaForm } from '../../components/forms/SchemaForm';
import { useAction } from '../../hooks/useAction';
import { formatDate, formatMoney } from '../../utils/format';

const statuses = ['Pending', 'Completed', 'Failed', 'Refunded'] as const;
const schema = z.object({ Status: z.enum(statuses), TransactionId: z.string().trim() });

export function PaymentsPage() {
  const [params, setParams] = useSearchParams();
  const order = Number(params.get('order')) || 0;
  const paymentId = Number(params.get('payment')) || 0;
  const [by, setBy] = useState(paymentId ? 'payment' : 'order');
  const [value, setValue] = useState(String(order || paymentId || ''));
  const payment = useQuery({
    queryKey: ['payment', order ? 'order' : 'id', order || paymentId],
    queryFn: () => order ? getPaymentByOrderId(order) : getPaymentById(paymentId),
    enabled: !!(order || paymentId),
  });
  const update = useAction(updatePaymentStatus, 'Payment updated');
  const cod = useAction(completeCodPayment, 'COD payment completed');
  const submit = (e: FormEvent) => { e.preventDefault(); if (Number(value) > 0) setParams({ [by]: value }); };
  const control = 'h-10 rounded-lg border border-line bg-surface px-3 text-sm';

  return (
    <>
      <PageHeader title="Payments" />
      <form onSubmit={submit} className="mb-6 flex flex-wrap gap-2">
        <select aria-label="Look up by" value={by} onChange={(e) => setBy(e.target.value)} className={control}>
          <option value="order">Order ID</option>
          <option value="payment">Payment ID</option>
        </select>
        <input type="number" min={1} aria-label="ID" placeholder="ID" value={value} onChange={(e) => setValue(e.target.value)} className={`${control} w-40`} />
        <Button type="submit" variant="secondary">Look up</Button>
      </form>
      {!(order || paymentId) ? <Empty>Look up a payment, or open one from the Orders table.</Empty> : (
        <QueryState query={payment}>
          {(p) => !p ? <Empty>No payment has been made for this order.</Empty> : (
            <div className="grid items-start gap-6 lg:grid-cols-2">
              <Card className="space-y-4">
                <Details rows={[
                  ['Payment ID', p.PaymentId], ['Order ID', p.OrderId], ['Method', p.PaymentMethod], ['Amount', formatMoney(p.Amount)],
                  ['Date', formatDate(p.PaymentDate)], ['Transaction', p.TransactionId ?? '—'], ['Status', <Badge value={p.Status} />],
                ]} />
                {['cod', 'cashondelivery'].includes(p.PaymentMethod.toLowerCase()) && p.Status === 'Pending' && (
                  <>
                    <p className="text-sm text-muted">Available once the order is marked shipped.</p>
                    <ConfirmButton label="Complete COD payment" message="Confirm cash was received. The order will be marked delivered."
                      onConfirm={() => cod.mutate({ PaymentId: p.PaymentId, OrderId: p.OrderId })} />
                  </>
                )}
              </Card>
              <Card>
                <h2 className="mb-2 font-semibold">Override status</h2>
                <p className="mb-4 text-sm text-muted">Setting an online payment to Completed also moves its order to Processing, whatever the order's current status.</p>
                <SchemaForm key={`${p.PaymentId}-${p.Status}`} schema={schema} submitLabel="Update payment" pending={update.isPending}
                  defaults={{ Status: p.Status, TransactionId: p.TransactionId ?? '' }}
                  onSubmit={(v) => update.mutate({ PaymentId: p.PaymentId, Status: v.Status, TransactionId: v.TransactionId || null })}
                  fields={[
                    { name: 'Status', label: 'Status', type: 'select', options: statuses.map((s) => ({ value: s, label: s })) },
                    { name: 'TransactionId', label: 'Transaction ID' },
                  ]} />
              </Card>
            </div>
          )}
        </QueryState>
      )}
    </>
  );
}
