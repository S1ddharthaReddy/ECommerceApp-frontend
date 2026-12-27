import { useQuery } from '@tanstack/react-query';
import { Minus, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { clearCart, getCart, removeCartItem, updateCartItem } from '../../api/cart.api';
import { buttonClass } from '../../components/common/button-styles';
import { ConfirmButton } from '../../components/common/ConfirmButton';
import { QueryState } from '../../components/common/QueryState';
import { Card, Details, Empty, PageHeader } from '../../components/common/ui';
import { useAction } from '../../hooks/useAction';
import { useAuth } from '../../hooks/useAuth';
import { formatMoney } from '../../utils/format';

export function CartPage() {
  const me = useAuth().session!.customerId;
  const cart = useQuery({ queryKey: ['cart', me], queryFn: () => getCart(me) });
  const update = useAction((v: { CartItemId: number; Quantity: number }) => updateCartItem({ CustomerId: me, ...v }));
  const remove = useAction((CartItemId: number) => removeCartItem({ CustomerId: me, CartItemId }), 'Item removed');
  const clear = useAction(() => clearCart(me), 'Cart cleared');
  const busy = update.isPending || remove.isPending;
  const step = 'grid size-8 place-items-center rounded-md border border-line disabled:opacity-40';

  return (
    <>
      <PageHeader title="Cart" />
      <QueryState query={cart}>
        {(data) => !data.CartItems?.length ? (
          <Empty>Your cart is empty. <Link to="/products" className="text-accent underline">Browse products</Link></Empty>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
            <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
              {data.CartItems.map((item) => (
                <li key={item.Id} className="flex flex-wrap items-center gap-4 p-4">
                  <div className="min-w-40 flex-1">
                    <Link to={`/products/${item.ProductId}`} className="font-medium hover:underline">{item.ProductName}</Link>
                    <p className="text-sm text-muted">{formatMoney(item.UnitPrice - item.Discount)} each</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className={step} aria-label={`Decrease ${item.ProductName}`} disabled={busy || item.Quantity <= 1}
                      onClick={() => update.mutate({ CartItemId: item.Id, Quantity: item.Quantity - 1 })}><Minus className="size-4" /></button>
                    <span className="w-8 text-center text-sm">{item.Quantity}</span>
                    <button className={step} aria-label={`Increase ${item.ProductName}`} disabled={busy || item.Quantity >= 100}
                      onClick={() => update.mutate({ CartItemId: item.Id, Quantity: item.Quantity + 1 })}><Plus className="size-4" /></button>
                  </div>
                  <span className="w-24 text-right text-sm font-medium">{formatMoney(item.TotalPrice)}</span>
                  <button className="text-sm text-muted hover:text-danger" disabled={busy} onClick={() => remove.mutate(item.Id)}>Remove</button>
                </li>
              ))}
            </ul>
            <Card className="h-fit space-y-4">
              <Details rows={[
                ['Subtotal', formatMoney(data.TotalBasePrice)],
                ['Discount', `−${formatMoney(data.TotalDiscount)}`],
                ['Total before shipping', <strong>{formatMoney(data.TotalAmount)}</strong>],
              ]} />
              <Link to="/checkout" className={`${buttonClass()} w-full`}>Checkout</Link>
              <ConfirmButton label="Clear cart" message="Remove every item from your cart?" loading={clear.isPending} onConfirm={() => clear.mutate(undefined)} />
            </Card>
          </div>
        )}
      </QueryState>
    </>
  );
}
