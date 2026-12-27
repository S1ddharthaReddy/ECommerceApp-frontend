import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { z } from 'zod';
import { getAllRefunds, getEligibleRefunds, processRefund, updateRefundStatus } from '../../api/refunds.api';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { QueryState } from '../../components/common/QueryState';
import { Badge, PageHeader, Table } from '../../components/common/ui';
import { SchemaForm, type Field } from '../../components/forms/SchemaForm';
import { useAction } from '../../hooks/useAction';
import { useAuth } from '../../hooks/useAuth';
import { REFUND_METHODS } from '../../types/models';
import { formatDate, formatMoney } from '../../utils/format';

const base = { RefundMethod: z.enum(REFUND_METHODS), RefundReason: z.string().trim().min(1, 'Add a reason').max(500) };
const fields: Field[] = [
  { name: 'RefundMethod', label: 'Refund method', type: 'select', options: REFUND_METHODS.map((m) => ({ value: m, label: m })) },
  { name: 'RefundReason', label: 'Reason', type: 'textarea' },
];

export function RefundsPage() {
  const me = useAuth().session!.customerId;
  const [processing, setProcessing] = useState(0);
  const [updating, setUpdating] = useState(0);
  const eligible = useQuery({ queryKey: ['refunds', 'eligible'], queryFn: getEligibleRefunds });
  const all = useQuery({ queryKey: ['refunds'], queryFn: getAllRefunds });
  const submitRefund = useAction(processRefund, 'Refund submitted. Check its status below.', () => setProcessing(0));
  const update = useAction(updateRefundStatus, 'Refund marked completed', () => setUpdating(0));

  return (
    <>
      <PageHeader title="Refunds" />
      <h2 className="mb-3 font-semibold">Awaiting processing</h2>
      <QueryState query={eligible}>
        {(list) => (
          <Table head={['Cancellation', 'Order ID', 'Order amount', 'Charges', 'Refund', 'Actions']} empty="Nothing is waiting for a refund."
            rows={list.map((r) => ({
              key: r.CancellationId,
              cells: [r.CancellationId, r.OrderId, formatMoney(r.OrderAmount), formatMoney(r.CancellationCharge), formatMoney(r.ComputedRefundAmount),
                <Button variant="secondary" onClick={() => setProcessing(r.CancellationId)}>Process</Button>],
            }))} />
        )}
      </QueryState>
      <h2 className="mt-10 mb-3 font-semibold">All refunds</h2>
      <QueryState query={all}>
        {(list) => (
          <Table head={['Refund ID', 'Cancellation', 'Amount', 'Method', 'Started', 'Status', 'Actions']} empty="No refunds yet."
            rows={[...list].sort((a, b) => b.Id - a.Id).map((r) => ({
              key: r.Id,
              cells: [r.Id, r.CancellationId, formatMoney(r.Amount), r.RefundMethod, formatDate(r.InitiatedAt), <Badge value={r.Status} />,
                r.Status !== 'Completed' ? <Button variant="secondary" onClick={() => setUpdating(r.Id)}>Complete manually</Button> : (r.TransactionId ?? '—')],
            }))} />
        )}
      </QueryState>
      {processing > 0 && (
        <Modal title={`Refund cancellation #${processing}`} onClose={() => setProcessing(0)}>
          <SchemaForm schema={z.object(base)} fields={fields} submitLabel="Process refund" pending={submitRefund.isPending}
            defaults={{ RefundMethod: 'Original' }} onSubmit={(v) => submitRefund.mutate({ ...v, CancellationId: processing, ProcessedBy: me })} />
        </Modal>
      )}
      {updating > 0 && (
        <Modal title={`Complete refund #${updating}`} onClose={() => setUpdating(0)}>
          <SchemaForm schema={z.object({ ...base, TransactionId: z.string().trim().min(1, 'Enter the transaction ID').max(100) })}
            fields={[{ name: 'TransactionId', label: 'Transaction ID' }, ...fields]} submitLabel="Mark completed" pending={update.isPending}
            defaults={{ RefundMethod: 'Manual' }} onSubmit={(v) => update.mutate({ ...v, RefundId: updating, ProcessedBy: me })} />
        </Modal>
      )}
    </>
  );
}
