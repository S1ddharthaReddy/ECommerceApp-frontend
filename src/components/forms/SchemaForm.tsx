import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, type FieldValues } from 'react-hook-form';
import type { z } from 'zod';
import { Button } from '../common/Button';
import { TextField } from './TextField';

export interface Field {
  name: string;
  label: string;
  type?: 'text' | 'email' | 'tel' | 'date' | 'password' | 'number' | 'url' | 'textarea' | 'select';
  options?: { value: string | number; label: string }[];
}

interface Props<T extends FieldValues> {
  schema: z.ZodType<T, FieldValues>;
  fields: Field[];
  defaults?: FieldValues;
  submitLabel: string;
  pending?: boolean;
  onSubmit: (values: T) => void;
}

/** A zod-validated form built from a field list. */
export function SchemaForm<T extends FieldValues>({ schema, fields, defaults, submitLabel, pending, onSubmit }: Props<T>) {
  const { register, handleSubmit, formState: { errors } } = useForm<FieldValues, unknown, T>({
    resolver: zodResolver(schema),
    defaultValues: defaults,
  });
  const control = 'w-full rounded-lg border border-line bg-surface px-3 text-base sm:text-sm';

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {fields.map(({ name, label, type = 'text', options }) => {
        const error = errors[name]?.message as string | undefined;
        if (type !== 'select' && type !== 'textarea') {
          return <TextField key={name} label={label} type={type} step="any" error={error} {...register(name)} />;
        }
        return (
          <label key={name} className="block text-sm font-medium">
            {label}
            {type === 'select' ? (
              <select className={`${control} mt-1.5 h-10 font-normal`} {...register(name)}>
                {options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            ) : (
              <textarea rows={3} className={`${control} mt-1.5 py-2 font-normal`} {...register(name)} />
            )}
            {error && <span className="mt-1 block font-normal text-danger">{error}</span>}
          </label>
        );
      })}
      <Button type="submit" loading={pending} className="w-full">{submitLabel}</Button>
    </form>
  );
}
