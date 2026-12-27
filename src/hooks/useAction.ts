import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { getErrorMessages } from '../utils/errors';

/** A mutation with toasts that refreshes server data afterwards, success or not. */
export function useAction<V, R>(fn: (values: V) => Promise<R>, success?: string, onDone?: (result: R, values: V) => void) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: (result, values) => {
      if (success) toast.success(success);
      onDone?.(result, values);
    },
    onError: (error) => toast.error(getErrorMessages(error).join(' ')),
    onSettled: () => client.invalidateQueries(),
  });
}
