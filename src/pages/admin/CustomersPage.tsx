import { useQuery } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { deleteCustomer, getCustomerById } from '../../api/customers.api';
import { Button } from '../../components/common/Button';
import { ConfirmButton } from '../../components/common/ConfirmButton';
import { QueryState } from '../../components/common/QueryState';
import { Card, Details, PageHeader } from '../../components/common/ui';
import { useAction } from '../../hooks/useAction';

export function CustomersPage() {
  const [value, setValue] = useState('');
  const [id, setId] = useState(0);
  const customer = useQuery({ queryKey: ['customer', id], queryFn: () => getCustomerById(id), enabled: id > 0 });
  const remove = useAction(deleteCustomer, 'Customer deactivated');
  const submit = (e: FormEvent) => { e.preventDefault(); setId(Number(value) || 0); };

  return (
    <>
      <PageHeader title="Customers" />
      <p className="mb-4 text-sm text-muted">The API has no customer list, so look customers up by ID.</p>
      <form onSubmit={submit} className="mb-6 flex gap-2">
        <input type="number" min={1} aria-label="Customer ID" placeholder="Customer ID" value={value} onChange={(e) => setValue(e.target.value)}
          className="h-10 w-48 rounded-lg border border-line bg-surface px-3 text-sm" />
        <Button type="submit" variant="secondary">Look up</Button>
      </form>
      {id > 0 && (
        <Card className="max-w-xl">
          <QueryState query={customer}>
            {(c) => (
              <div className="space-y-4">
                <Details rows={[
                  ['Name', `${c.FirstName} ${c.LastName}`], ['Email', c.Email], ['Phone', c.PhoneNumber], ['Date of birth', c.DateOfBirth.slice(0, 10)],
                ]} />
                <ConfirmButton label="Deactivate customer" message={`Deactivate ${c.FirstName} ${c.LastName}? They will no longer be able to sign in, and the API offers no way to undo this.`}
                  loading={remove.isPending} onConfirm={() => remove.mutate(c.Id)} />
              </div>
            )}
          </QueryState>
        </Card>
      )}
    </>
  );
}
