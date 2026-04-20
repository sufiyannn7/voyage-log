// ─── ConfirmDialog — delete / destructive action confirmation ─────────────────
import Modal from './Modal';

/**
 * Props:
 *  isOpen      — boolean
 *  onClose     — callback
 *  onConfirm   — async callback
 *  title       — string
 *  message     — string
 *  confirmText — button label (default: 'Delete')
 *  loading     — boolean
 */
export default function ConfirmDialog({
  isOpen, onClose, onConfirm,
  title = 'Are you sure?',
  message = 'This action cannot be undone.',
  confirmText = 'Delete',
  loading = false,
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      <p style={{ color:'var(--text-secondary)', fontSize:14, margin:'0 0 24px' }}>
        {message}
      </p>
      <div style={{ display:'flex', gap:10, justifyContent:'flex-end' }}>
        <button className="btn btn-secondary" onClick={onClose} disabled={loading}>
          Cancel
        </button>
        <button
          className="btn btn-danger"
          onClick={onConfirm}
          disabled={loading}
          style={{ minWidth:90 }}
        >
          {loading ? 'Deleting…' : confirmText}
        </button>
      </div>
    </Modal>
  );
}
