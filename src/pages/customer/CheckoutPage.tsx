import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createAddress, getAddresses } from '../../api/addresses.api';
import { getCart } from '../../api/cart.api';
import { createOrder } from '../../api/orders.api';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { QueryState } from '../../components/common/QueryState';
import { Card, Details, Empty, PageHeader } from '../../components/common/ui';
import { SchemaForm } from '../../components/forms/SchemaForm';
import { addressFields, addressSchema } from '../../components/forms/schemas';
import { useAction } from '../../hooks/useAction';
import { useAuth } from '../../hooks/useAuth';
import type { AddressInput } from '../../types/models';
import { formatMoney } from '../../utils/format';

export function CheckoutPage() {
  const me = useAuth().session!.customerId;
  const navigate = useNavigate();
  const cart = useQuery({ queryKey: ['cart', me], queryFn: () => getCart(me) });
  const addresses = useQuery({ queryKey: ['addresses', me], queryFn: () => getAddresses(me) });
  const [shipping, setShipping] = useState(0);
  const [billing, setBilling] = useState(0);
  const [sameBilling, setSameBilling] = useState(true);
  const [adding, setAdding] = useState(false);

  const add = useAction((v: AddressInput) => createAddress({ ...v, CustomerId: me }), 'Address saved', () => setAdding(false));
  const place = useAction(createOrder, 'Order created. Choose a payment method.',
    (order) => navigate(`/orders/${order.Id}`, { replace: true }));

  return (
    <>
      <PageHeader title="Checkout">
        <Button variant="secondary" onClick={() => setAdding(true)}>Add address</Button>
      </PageHeader>
      <QueryState query={cart}>
        {(data) => (
          <QueryState query={addresses}>
            {(list) => {
              if (!data.CartItems?.length) return <Empty>Your cart is empty. <Link to="/products" className="text-accent underline">Browse products</Link></Empty>;
              const pick = (value: number) => list.find((a) => a.Id === value)?.Id ?? list[0]?.Id ?? 0;
              const shippingId = pick(shipping);
              const billingId = sameBilling ? shippingId : pick(billing);
              const choose = (legend: string, name: string, selected: number, onSelect: (id: number) => void) => (
                <fieldset>
                  <legend className="mb-2 font-medium">{legend}</legend>
                  <div className="space-y-2">
                    {list.map((a) => (
                      <label key={a.Id} className={`flex gap-3 rounded-xl border bg-surface p-4 text-sm ${selected === a.Id ? 'border-accent' : 'border-line'}`}>
                        <input type="radio" name={name} checked={selected === a.Id} onChange={() => onSelect(a.Id)} />
                        <span>{a.AddressLine1}, {a.AddressLine2}<br />{a.City}, {a.State} {a.PostalCode}, {a.Country}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              );
              return (
                <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
                  <div className="space-y-6">
                    {!list.length ? <Empty>Add an address to continue.</Empty> : (
                      <>
                        {choose('Shipping address', 'shipping', shippingId, setShipping)}
                        <label className="flex items-center gap-2 text-sm">
                          <input type="checkbox" checked={sameBilling} onChange={(e) => setSameBilling(e.target.checked)} />
                          Bill to the same address
                        </label>
                        {!sameBilling && choose('Billing address', 'billing', billingId, setBilling)}
                      </>
                    )}
                  </div>
                  <Card className="h-fit space-y-4">
                    <Details rows={[
                      ...data.CartItems.map((i) => [`${i.ProductName} × ${i.Quantity}`, formatMoney(i.TotalPrice)] as [string, string]),
                      ['Items total', <strong>{formatMoney(data.TotalAmount)}</strong>],
                    ]} />
                    <p className="text-xs text-muted">Shipping is added when the order is created. Prices are confirmed by the server, and payment is the next step.</p>
                    <Button className="w-full" loading={place.isPending} disabled={!shippingId || !billingId}
                      onClick={() => place.mutate({
                        CustomerId: me, ShippingAddressId: shippingId, BillingAddressId: billingId,
                        OrderItems: data.CartItems!.map((i) => ({ ProductId: i.ProductId, Quantity: i.Quantity })),
                      })}>
                      Create order
                    </Button>
                  </Card>
                </div>
              );
            }}
          </QueryState>
        )}
      </QueryState>
      {adding && (
        <Modal title="Add address" onClose={() => setAdding(false)}>
          <SchemaForm schema={addressSchema} fields={addressFields} submitLabel="Save address" pending={add.isPending} onSubmit={(v) => add.mutate(v)} />
        </Modal>
      )}
    </>
  );
}
