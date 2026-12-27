import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getAllCancellations } from '../../api/cancellations.api';
import { getAllOrders } from '../../api/orders.api';
import { getProducts } from '../../api/products.api';
import { getEligibleRefunds } from '../../api/refunds.api';
import { Card, PageHeader } from '../../components/common/ui';
import { formatMoney } from '../../utils/format';

function Metric<T>({ label, to, query, value }: { label: string; to: string; query: UseQueryResult<T>; value: (d: T) => string | number }) {
  return (
    <Link to={to}>
      <Card className="hover:border-ink/30">
        <p className="text-sm text-muted">{label}</p>
        <p className="mt-2 text-2xl font-semibold">{query.data !== undefined ? value(query.data) : query.isError ? 'Unavailable' : '…'}</p>
      </Card>
    </Link>
  );
}

export function DashboardPage() {
  const orders = useQuery({ queryKey: ['orders'], queryFn: getAllOrders });
  const products = useQuery({ queryKey: ['products'], queryFn: getProducts });
  const cancellations = useQuery({ queryKey: ['cancellations'], queryFn: getAllCancellations });
  const refunds = useQuery({ queryKey: ['refunds', 'eligible'], queryFn: getEligibleRefunds });
  return (
    <>
      <PageHeader title="Dashboard" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Metric label="Orders" to="/admin/orders" query={orders} value={(d) => d.length} />
        <Metric label="Order value, excluding canceled (not payments received)" to="/admin/orders" query={orders}
          value={(d) => formatMoney(d.filter((o) => o.OrderStatus !== 'Canceled').reduce((sum, o) => sum + o.TotalAmount, 0))} />
        <Metric label="Orders to ship" to="/admin/orders" query={orders} value={(d) => d.filter((o) => o.OrderStatus === 'Processing').length} />
        <Metric label="Pending cancellations" to="/admin/cancellations" query={cancellations} value={(d) => d.filter((c) => c.Status === 'Pending').length} />
        <Metric label="Refunds awaiting processing" to="/admin/refunds" query={refunds} value={(d) => d.length} />
        <Metric label="Available products with stock of 5 or less" to="/admin/products" query={products}
          value={(d) => d.filter((p) => p.IsAvailable && p.StockQuantity <= 5).length} />
      </div>
    </>
  );
}
