import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { z } from 'zod';
import { getAllCancellations, updateCancellationStatus } from '../../api/cancellations.api';
import { SearchBox } from '../../components/admin/SearchBox';
import { matches } from '../../utils/search';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { QueryState } from '../../components/common/QueryState';
import { Badge, PageHeader, Table } from '../../components/common/ui';
import { SchemaForm } from '../../components/forms/SchemaForm';
import { useAction } from '../../hooks/useAction';
import { useAuth } from '../../hooks/useAuth';
import type { Cancellation } from '../../types/models';
import { formatDate, formatMoney } from '../../utils/format';

export function AdminCancellationsPage() {
  const me = useAuth().session!.customerId;
  const [term, setTerm] = useState('');
  const [selected, setSelected] = useState<Cancellation | null>(null);
  const query = useQuery({ queryKey: ['cancellations'], queryFn: getAllCancellations });
  const update = useAction(updateCancellationStatus, 'Cancellation updated', () => setSelected(null));
  const schema = z.object({
    Status: z.enum(['Approved', 'Rejected']),
    CancellationCharges: z.coerce.number().min(0, 'Cannot be negative').max(selected?.OrderAmount ?? 0, 'Cannot exceed the order amount'),
    Remarks: z.string().trim().min(1, 'Add a remark').max(500),
  });

  return (
    <>
      <PageHeader title="Cancellations" />
      <div className="mb-4"><SearchBox label="Search status, reason or order ID" value={term} onChange={setTerm} /></div>
      <QueryState query={query}>
        {(list) => (
          <Table head={['ID', 'Order ID', 'Requested', 'Reason', 'Amount', 'Status', 'Actions']} empty="No cancellation requests."
            rows={[...list].sort((a, b) => b.Id - a.Id).filter((c) => matches(term, c.Status, c.Reason, c.OrderId)).map((c) => ({
              key: c.Id,
              cells: [c.Id, c.OrderId, formatDate(c.RequestedAt), c.Reason, formatMoney(c.OrderAmount), <Badge value={c.Status} />,
                c.Status === 'Pending' ? <Button variant="secondary" onClick={() => setSelected(c)}>Review</Button> : (c.Remarks ?? '—')],
            }))} />
        )}
      </QueryState>
      {selected && (
        <Modal title={`Cancellation #${selected.Id}`} onClose={() => setSelected(null)}>
          <SchemaForm schema={schema} submitLabel="Save decision" pending={update.isPending}
            defaults={{ Status: 'Approved', CancellationCharges: 0 }}
            onSubmit={(v) => update.mutate({ ...v, CancellationId: selected.Id, ProcessedBy: me })}
            fields={[
              { name: 'Status', label: 'Decision', type: 'select', options: [{ value: 'Approved', label: 'Approve' }, { value: 'Rejected', label: 'Reject' }] },
              { name: 'CancellationCharges', label: 'Cancellation charges', type: 'number' },
              { name: 'Remarks', label: 'Remarks', type: 'textarea' },
            ]} />
        </Modal>
      )}
    </>
  );
}
