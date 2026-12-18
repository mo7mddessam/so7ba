import { useRef, useState } from 'react';
import Icon from './Icon.jsx';

// Mirrors backend upload rules: single "image" field, JPEG/PNG/WEBP, max 2 MB.
export default function ImagePicker({ onPick, label = 'تغيير الصورة', className = 'btn btn-soft btn-sm' }) {
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const change = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return setError('الصور المسموحة: JPEG أو PNG أو WEBP');
    if (file.size > 2 * 1024 * 1024) return setError('الصورة كبيرة (الحد الأقصى 2 ميجا)');
    setError(''); setBusy(true);
    try { await onPick(file); } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  return (
    <div className="stack-sm" style={{ alignItems: 'flex-start' }}>
      <input ref={ref} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={change} />
      <button type="button" className={className} onClick={() => ref.current?.click()} disabled={busy}>
        {busy ? <span className="spinner" /> : <Icon name="camera" size={16} />} {label}
      </button>
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}
