import { useState } from 'react';
import { Button } from './Button';
import { Modal } from './Modal';

interface Props { label: string; message: string; onConfirm: () => void; loading?: boolean }

export function ConfirmButton({ label, message, onConfirm, loading }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="danger" loading={loading} onClick={() => setOpen(true)}>{label}</Button>
      {open && (
        <Modal title={label} onClose={() => setOpen(false)}>
          <p className="text-sm text-muted">{message}</p>
          <div className="mt-5 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={() => { setOpen(false); onConfirm(); }}>Confirm</Button>
          </div>
        </Modal>
      )}
    </>
  );
}
