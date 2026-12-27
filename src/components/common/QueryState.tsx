import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { getErrorMessages } from '../../utils/errors';
import { Button } from './Button';
import { ErrorAlert } from './ErrorAlert';

/** Loading and error handling for a query; renders children once data exists. */
export function QueryState<T>({ query, children }: { query: UseQueryResult<T>; children: (data: T) => ReactNode }) {
  if (query.isPending) {
    return <div role="status" aria-label="Loading" className="h-40 animate-pulse rounded-xl bg-line/60" />;
  }
  if (query.isError) {
    return (
      <div className="space-y-3">
        <ErrorAlert messages={getErrorMessages(query.error)} />
        <Button variant="secondary" loading={query.isFetching} onClick={() => query.refetch()}>Try again</Button>
      </div>
    );
  }
  return <>{children(query.data)}</>;
}
