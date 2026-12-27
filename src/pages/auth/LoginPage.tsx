import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { z } from 'zod';
import { Button } from '../../components/common/Button';
import { ErrorAlert } from '../../components/common/ErrorAlert';
import { TextField } from '../../components/forms/TextField';
import { AuthCard } from '../../components/layout/AuthCard';
import { useAuth } from '../../hooks/useAuth';
import { getErrorMessages } from '../../utils/errors';

const schema = z.object({
  Email: z.email('Enter a valid email address'),
  Password: z.string().min(8, 'Passwords have at least 8 characters'),
});

export function LoginPage() {
  const { session, signIn } = useAuth();
  const state = useLocation().state as { from?: string; email?: string } | null;
  const mutation = useMutation({ mutationFn: signIn });
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { Email: state?.email ?? '', Password: '' },
  });

  if (session) return <Navigate to={state?.from ?? '/'} replace />;

  return (
    <AuthCard title="Sign in" subtitle={<>New here? <Link to="/register" className="text-accent underline">Create an account</Link></>}>
      <form noValidate onSubmit={handleSubmit((values) => mutation.mutate(values))} className="space-y-4">
        {mutation.error && <ErrorAlert messages={getErrorMessages(mutation.error)} />}
        <TextField label="Email" type="email" autoComplete="email" error={errors.Email?.message} {...register('Email')} />
        <TextField label="Password" type="password" autoComplete="current-password" error={errors.Password?.message} {...register('Password')} />
        <Button type="submit" loading={mutation.isPending} className="w-full">Sign in</Button>
      </form>
    </AuthCard>
  );
}
