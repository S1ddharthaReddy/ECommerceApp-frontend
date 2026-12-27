import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { changePassword, getCustomerById, updateCustomer } from '../../api/customers.api';
import { QueryState } from '../../components/common/QueryState';
import { Card, PageHeader } from '../../components/common/ui';
import { SchemaForm } from '../../components/forms/SchemaForm';
import { personFields, personShape } from '../../components/forms/schemas';
import { useAction } from '../../hooks/useAction';
import { useAuth } from '../../hooks/useAuth';

const passwordSchema = z.object({
  CurrentPassword: z.string().min(1, 'Enter your current password'),
  NewPassword: z.string().min(8, 'Use at least 8 characters'),
  ConfirmNewPassword: z.string(),
}).refine((v) => v.NewPassword === v.ConfirmNewPassword, { path: ['ConfirmNewPassword'], message: 'Passwords do not match' });

export function ProfilePage() {
  const { session, isCustomer, signOut } = useAuth();
  const me = session!.customerId;
  const customer = useQuery({ queryKey: ['customer', me], queryFn: () => getCustomerById(me) });
  const save = useAction((v: z.infer<z.ZodObject<typeof personShape>>) => updateCustomer({ ...v, CustomerId: me }), 'Profile updated');
  const password = useAction(
    (v: z.infer<typeof passwordSchema>) => changePassword({ ...v, CustomerId: me }),
    'Password changed. Sign in with the new password.', signOut);

  return (
    <>
      <PageHeader title="Profile" />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Card>
          <QueryState query={customer}>
            {(c) => (
              // Only customers may call UpdateCustomer.
              <fieldset disabled={!isCustomer}>
                <SchemaForm key={c.Id} schema={z.object(personShape)} fields={personFields} submitLabel="Save changes"
                  pending={save.isPending} defaults={{ ...c, DateOfBirth: c.DateOfBirth.slice(0, 10) }} onSubmit={(v) => save.mutate(v)} />
              </fieldset>
            )}
          </QueryState>
        </Card>
        {isCustomer && (
          <Card>
            <h2 className="mb-4 font-semibold">Change password</h2>
            <SchemaForm schema={passwordSchema} submitLabel="Change password" pending={password.isPending} onSubmit={(v) => password.mutate(v)}
              fields={[
                { name: 'CurrentPassword', label: 'Current password', type: 'password' },
                { name: 'NewPassword', label: 'New password', type: 'password' },
                { name: 'ConfirmNewPassword', label: 'Confirm new password', type: 'password' },
              ]} />
          </Card>
        )}
      </div>
    </>
  );
}
