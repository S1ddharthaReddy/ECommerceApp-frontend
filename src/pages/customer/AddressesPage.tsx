import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { createAddress, deleteAddress, getAddresses, updateAddress } from '../../api/addresses.api';
import { Button } from '../../components/common/Button';
import { ConfirmButton } from '../../components/common/ConfirmButton';
import { Modal } from '../../components/common/Modal';
import { QueryState } from '../../components/common/QueryState';
import { Card, Empty, PageHeader } from '../../components/common/ui';
import { SchemaForm } from '../../components/forms/SchemaForm';
import { addressFields, addressSchema } from '../../components/forms/schemas';
import { useAction } from '../../hooks/useAction';
import { useAuth } from '../../hooks/useAuth';
import type { Address, AddressInput } from '../../types/models';

export function AddressesPage() {
  const me = useAuth().session!.customerId;
  const [editing, setEditing] = useState<Address | 'new' | null>(null);
  const addresses = useQuery({ queryKey: ['addresses', me], queryFn: () => getAddresses(me) });
  const save = useAction(
    (v: AddressInput): Promise<unknown> => editing && editing !== 'new'
      ? updateAddress({ ...v, CustomerId: me, AddressId: editing.Id })
      : createAddress({ ...v, CustomerId: me }),
    'Address saved', () => setEditing(null));
  const remove = useAction((AddressId: number) => deleteAddress({ CustomerId: me, AddressId }), 'Address deleted');

  return (
    <>
      <PageHeader title="Addresses"><Button onClick={() => setEditing('new')}>Add address</Button></PageHeader>
      <QueryState query={addresses}>
        {(list) => !list.length ? <Empty>No saved addresses.</Empty> : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {list.map((a) => (
              <li key={a.Id}>
                <Card>
                  <p className="text-sm">{a.AddressLine1}, {a.AddressLine2}<br />{a.City}, {a.State} {a.PostalCode}<br />{a.Country}</p>
                  <div className="mt-4 flex gap-2">
                    <Button variant="secondary" onClick={() => setEditing(a)}>Edit</Button>
                    <ConfirmButton label="Delete" message="Delete this address? Addresses used by an order may not be removable." onConfirm={() => remove.mutate(a.Id)} />
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </QueryState>
      {editing && (
        <Modal title={editing === 'new' ? 'Add address' : 'Edit address'} onClose={() => setEditing(null)}>
          <SchemaForm schema={addressSchema} fields={addressFields} submitLabel="Save address" pending={save.isPending}
            defaults={editing === 'new' ? undefined : editing} onSubmit={(v) => save.mutate(v)} />
        </Modal>
      )}
    </>
  );
}
