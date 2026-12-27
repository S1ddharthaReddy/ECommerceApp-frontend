import type { ReactNode } from 'react';

export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      {children}
    </div>
  );
}

export const Card = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <div className={`rounded-xl border border-line bg-surface p-5 ${className}`}>{children}</div>
);

export const Empty = ({ children }: { children: ReactNode }) => (
  <div className="rounded-xl border border-dashed border-line px-5 py-12 text-center text-sm text-muted">{children}</div>
);

const tones: Record<string, string> = {
  Completed: 'border-accent/30 text-accent', Delivered: 'border-accent/30 text-accent',
  Approved: 'border-accent/30 text-accent', Active: 'border-accent/30 text-accent',
  Failed: 'border-danger/30 text-danger', Rejected: 'border-danger/30 text-danger',
  Canceled: 'border-danger/30 text-danger',
};

export const Badge = ({ value }: { value: string }) => (
  <span className={`inline-block rounded-md border px-2 py-0.5 text-xs font-medium ${tones[value] ?? 'border-line text-muted'}`}>
    {value}
  </span>
);

export function Table({ head, rows, empty }: { head: string[]; rows: { key: number; cells: ReactNode[] }[]; empty: string }) {
  if (!rows.length) return <Empty>{empty}</Empty>;
  return (
    <div className="overflow-x-auto rounded-xl border border-line bg-surface">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-line text-muted">
          <tr>{head.map((h) => <th key={h} className="px-4 py-3 font-medium whitespace-nowrap">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((row) => (
            <tr key={row.key} className="[&>td:first-child]:whitespace-nowrap">{row.cells.map((cell, i) => <td key={head[i]} className="px-4 py-3 align-middle">{cell}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const Details = ({ rows }: { rows: [string, ReactNode][] }) => (
  <dl className="divide-y divide-line text-sm">
    {rows.map(([label, value]) => (
      <div key={label} className="flex justify-between gap-4 py-2">
        <dt className="text-muted">{label}</dt>
        <dd className="text-right break-words">{value}</dd>
      </div>
    ))}
  </dl>
);
