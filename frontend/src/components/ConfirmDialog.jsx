import { AlertTriangle } from 'lucide-react';
import ModalDialog from './ModalDialog.jsx';

export default function ConfirmDialog({
  open,
  title = 'Confirm action',
  message,
  confirmLabel = 'Delete',
  busy = false,
  onConfirm,
  onCancel,
}) {
  return (
    <ModalDialog
      open={open}
      onClose={onCancel}
      title={title}
      size="narrow"
      footer={
        <>
          <button
            type="button"
            className="btn btn-secondary"
            autoFocus
            disabled={busy}
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            disabled={busy}
            onClick={onConfirm}
          >
            {busy ? 'Working…' : confirmLabel}
          </button>
        </>
      }
    >
      <div className="form-alert warning" style={{ marginBottom: 0 }}>
        <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
        <span>{message}</span>
      </div>
    </ModalDialog>
  );
}
