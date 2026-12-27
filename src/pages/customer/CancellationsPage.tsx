import { useQuery } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { getCancellationById } from '../../api/cancellations.api';
import { getOrdersByCustomer } from '../../api/orders.api';
import { getRefundById } from '../../api/refunds.api';
import { Button } from '../../components/common/Button';
import { QueryState } from '../../components/common/QueryState';
import { Badge, Card, Details, Empty, PageHeader } from '../../components/common/ui';
import { useAuth } from '../../hooks/useAuth';
import { savedCancellations } from '../../utils/cancellations';
import { formatDate, formatMoney } from '../../utils/format';

function Lookup({ label, onFind }: { label: string; onFind: (id: number) => void }) {
  const [value, setValue] = useState('');
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (Number(value) > 0) onFind(Number(value));
  };
  return (
    <form onSubmit={submit} className="flex gap-2">
      <input type="number" min={1} aria-label={label} placeholder={label} value={value} onChange={(e) => setValue(e.target.value)}
        className="h-10 w-48 rounded-lg border border-line bg-surface px-3 text-sm" />
      <Button type="submit" variant="secondary">Look up</Button>
    </form>
  );
}

/** Only shows records for the signed-in customer's own orders. */
function CancellationCard({ id, myOrders }: { id: number; myOrders: Set<number> }) {
  const query = useQuery({ queryKey: ['cancellation', id], queryFn: () => getCancellationById(id) });
  return (
    <Card>
      <QueryState query={query}>
        {(c) => !myOrders.has(c.OrderId) ? <p className="text-sm text-muted">No cancellation #{id} found on your orders.</p> : (
          <>
            <h3 className="mb-2 font-medium">Cancellation #{c.Id}</h3>
            <Details rows={[
              ['Order', <Link to={`/orders/${c.OrderId}`} className="text-accent underline">View order</Link>],
              ['Status', <Badge value={c.Status} />],
              ['Requested', formatDate(c.RequestedAt)],
              ['Reason', c.Reason],
              ['Order amount', formatMoney(c.OrderAmount)],
              ['Charges', formatMoney(c.CancellationCharges ?? 0)],
              ['Remarks', c.Remarks ?? '—'],
            ]} />
          </>
        )}
      </QueryState>
    </Card>
  );
}

export function CancellationsPage() {
  const me = useAuth().session!.customerId;
  const [lookedUp, setLookedUp] = useState(0);
  const [refundId, setRefundId] = useState(0);
  const orders = useQuery({ queryKey: ['orders', me], queryFn: () => getOrdersByCustomer(me) });
  const refund = useQuery({ queryKey: ['refund', refundId], queryFn: () => getRefundById(refundId), enabled: refundId > 0 });
  // A refund only identifies a cancellation, so ownership is checked through it.
  const refundOwner = useQuery({
    queryKey: ['cancellation', refund.data?.CancellationId],
    queryFn: () => getCancellationById(refund.data!.CancellationId),
    enabled: !!refund.data,
  });
  const ids = [...new Set([...(lookedUp ? [lookedUp] : []), ...savedCancellations(me).map((c) => c.id)])];

  return (
    <>
      <PageHeader title="Cancellations and refunds" />
      <QueryState query={orders}>
        {(list) => {
          const myOrders = new Set(list.map((o) => o.Id));
          return (
            <div className="grid gap-10 lg:grid-cols-2">
              <section className="space-y-4">
                <h2 className="font-semibold">Cancellations</h2>
                <Lookup label="Cancellation ID" onFind={setLookedUp} />
                {ids.length ? ids.map((id) => <CancellationCard key={id} id={id} myOrders={myOrders} />)
                  : <Empty>Request a cancellation from a processing order. Requests made in this browser appear here.</Empty>}
              </section>
              <section className="space-y-4">
                <h2 className="font-semibold">Refund status</h2>
                <Lookup label="Refund ID" onFind={setRefundId} />
                {!refundId ? <Empty>Enter your refund ID, from your refund email or support, to see its status.</Empty> : (
                  <Card>
                    <QueryState query={refund}>
                      {(r) => (
                        <QueryState query={refundOwner}>
                          {(c) => !myOrders.has(c.OrderId) ? <p className="text-sm text-muted">No refund #{r.Id} found on your orders.</p> : (
                            <Details rows={[
                              ['Status', <Badge value={r.Status} />],
                              ['Amount', formatMoney(r.Amount)],
                              ['Method', r.RefundMethod],
                              ['Started', formatDate(r.InitiatedAt)],
                              ['Completed', r.Status === 'Completed' ? formatDate(r.CompletedAt) : '—'],
                              ['Transaction', r.TransactionId ?? '—'],
                            ]} />
                          )}
                        </QueryState>
                      )}
                    </QueryState>
                  </Card>
                )}
              </section>
            </div>
          );
        }}
      </QueryState>
    </>
  );
}
