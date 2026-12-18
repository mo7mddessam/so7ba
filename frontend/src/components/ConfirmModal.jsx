import { useState } from 'react';
import Modal from './Modal.jsx';

export default function ConfirmModal({ title, message, confirmLabel = 'تأكيد', danger, onConfirm, onClose }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const go = async () => {
    setBusy(true); setError('');
    try { await onConfirm(); onClose(); } catch (e) { setError(e.message); setBusy(false); }
  };
  return (
    <Modal title={title} onClose={onClose}>
      <div className="stack">
        <p>{message}</p>
        {error && <div className="form-error">{error}</div>}
        <div className="row">
          <button className={`btn grow ${danger ? 'btn-danger' : ''}`} onClick={go} disabled={busy}>{busy ? <span className="spinner" /> : confirmLabel}</button>
          <button className="btn btn-ghost grow" onClick={onClose}>إلغاء</button>
        </div>
      </div>
    </Modal>
  );
}
