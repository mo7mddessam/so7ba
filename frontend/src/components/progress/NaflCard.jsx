import { useState } from 'react';
import Icon from '../Icon.jsx';
import { naflApi } from '../../api/index.js';
import { useToast } from '../../context/ToastContext.jsx';
import { NAFL } from '../../utils/constants.js';

export default function NaflCard({ data, onChanged }) {
  const toast = useToast();
  const [busy, setBusy] = useState('');
  const done = data.nawafil.filter((n) => n.done).length;

  const toggle = async (n) => {
    setBusy(n.type);
    try { await (n.done ? naflApi.remove(n.type) : naflApi.log(n.type)); await onChanged(); } catch (e) { toast.error(e.message); } finally { setBusy(''); }
  };

  return (
    <div className="card appear">
      <div className="card-title">
        <h3><Icon name="star" size={20} /> السنن والنوافل</h3>
        <span className="badge num">{done}/{data.nawafil.length}</span>
      </div>
      <div className="row wrap" style={{ gap: 8 }}>
        {data.nawafil.map((n) => (
          <button key={n.type} className={`chip ${n.done ? 'on' : ''}`} disabled={busy === n.type} onClick={() => toggle(n)}>
            {n.done && <Icon name="check" size={14} />} {NAFL[n.type] || n.type}
          </button>
        ))}
      </div>
    </div>
  );
}
