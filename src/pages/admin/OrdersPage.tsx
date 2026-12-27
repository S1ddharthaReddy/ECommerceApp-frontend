import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getAllOrders, updateOrderStatus } from '../../api/orders.api';
import { SearchBox } from '../../components/admin/SearchBox';
import { matches } from '../../utils/search';
import { Button } from '../../components/common/Button';
import { QueryState } from '../../components/common/QueryState';
import { Badge, PageHeader, Table } from '../../components/common/ui';
import { useAction } from '../../hooks/useAction';
import type { OrderStatus } from '../../types/models';
import { formatDate, formatMoney } from '../../utils/format';

// Mirrors AllowedStatusTransitions in OrderService. Canceling goes through cancellations.
const next: Partial<Record<OrderStatus, OrderStatus>> = { Pending: 'Processing', Processing: 'Shipped', Shipped: 'Delivered' };

export function AdminOrdersPage() {
  const [term, setTerm] = useState('');
  const orders = useQuery({ queryKey: ['orders'], queryFn: getAllOrders });
  const update = useAction(updateOrderStatus, 'Order status updated');

  return (
    <>
      <PageHeader title="Orders" />
      <div className="mb-4"><SearchBox label="Search number, status or customer ID" value={term} onChange={setTerm} /></div>
      <QueryState query={orders}>
        {(list) => (
          <Table head={['Order', 'Order ID', 'Customer ID', 'Date', 'Total', 'Status', 'Actions']} empty="No orders found."
            rows={[...list].sort((a, b) => b.Id - a.Id).filter((o) => matches(term, o.OrderNumber, o.OrderStatus, o.CustomerId)).map((o) => {
              const status = next[o.OrderStatus];
              return {
                key: o.Id,
                cells: [o.OrderNumber, o.Id, o.CustomerId, formatDate(o.OrderDate), formatMoney(o.TotalAmount), <Badge value={o.OrderStatus} />,
                  <span className="flex items-center gap-3 whitespace-nowrap">
                    {status && <Button variant="secondary" disabled={update.isPending} onClick={() => update.mutate({ OrderId: o.Id, OrderStatus: status })}>Mark {status.toLowerCase()}</Button>}
                    <Link to={`/admin/payments?order=${o.Id}`} className="text-accent underline">Payment</Link>
                  </span>],
              };
            })} />
        )}
      </QueryState>
    </>
  );
}
