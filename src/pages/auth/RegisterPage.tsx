import { Link, Navigate, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import * as authApi from '../../api/auth.api';
import { SchemaForm } from '../../components/forms/SchemaForm';
import { personFields, personShape } from '../../components/forms/schemas';
import { AuthCard } from '../../components/layout/AuthCard';
import { useAction } from '../../hooks/useAction';
import { useAuth } from '../../hooks/useAuth';

const schema = z.object({ ...personShape, Password: z.string().min(8, 'Use at least 8 characters') });

export function RegisterPage() {
  const { session } = useAuth();
  const navigate = useNavigate();
  const register = useAction(authApi.register, 'Account created. Sign in to continue.',
    (_, values) => navigate('/login', { state: { email: values.Email } }));

  if (session) return <Navigate to="/" replace />;

  return (
    <AuthCard title="Create account" subtitle={<>Already registered? <Link to="/login" className="text-accent underline">Sign in</Link></>}>
      <SchemaForm schema={schema} fields={[...personFields, { name: 'Password', label: 'Password', type: 'password' }]}
        submitLabel="Create account" pending={register.isPending} onSubmit={(v) => register.mutate(v)} />
    </AuthCard>
  );
}
