import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getOrdersByCustomer } from '../../api/orders.api';
import { QueryState } from '../../components/common/QueryState';
import { Badge, PageHeader, Table } from '../../components/common/ui';
import { useAuth } from '../../hooks/useAuth';
import { formatDate, formatMoney } from '../../utils/format';

export function OrdersPage() {
  const me = useAuth().session!.customerId;
  const orders = useQuery({ queryKey: ['orders', me], queryFn: () => getOrdersByCustomer(me) });
  return (
    <>
      <PageHeader title="Orders" />
      <QueryState query={orders}>
        {(list) => (
          <Table head={['Order', 'Date', 'Status', 'Total']} empty="You have not placed any orders yet."
            rows={[...list].sort((a, b) => b.Id - a.Id).map((o) => ({
              key: o.Id,
              cells: [
                <Link to={`/orders/${o.Id}`} className="font-medium text-accent underline">{o.OrderNumber}</Link>,
                formatDate(o.OrderDate), <Badge value={o.OrderStatus} />, formatMoney(o.TotalAmount),
              ],
            }))} />
        )}
      </QueryState>
    </>
  );
}
