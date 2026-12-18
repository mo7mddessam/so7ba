import { useState } from 'react';
import Modal from '../Modal.jsx';
import Icon from '../Icon.jsx';
import { prayersApi } from '../../api/index.js';
import { REASONS, STATUSES } from '../../utils/constants.js';

// Rules mirrored from the backend (prayerService + logPrayerSchema):
//  jamaa/alone  → only while the prayer's time is running
//  qadaa/missed → only after the time ended
//  excused      → female only
//  reason       → required for alone & missed, optional for qadaa, never for jamaa/excused
//  reason_note  → required when reason === 'other'
const NEEDS_REASON = ['alone', 'missed'];
const OPTIONAL_REASON = ['qadaa'];

export default function RecordPrayerModal({ prayer, gender, onClose, onSaved }) {
  const [status, setStatus] = useState(prayer.status || '');
  const [reason, setReason] = useState(prayer.reason || '');
  const [note, setNote] = useState(prayer.reason_note || '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const isNow = prayer.phase === 'now';
  const entries = Object.entries(STATUSES).filter(([k, v]) => !v.femaleOnly || gender === 'female');
  const available = (k) => {
    if (k === 'excused') return true;
    return ['jamaa', 'alone'].includes(k) ? isNow : !isNow;
  };
  const askReason = NEEDS_REASON.includes(status) || OPTIONAL_REASON.includes(status);

  const submit = async () => {
    if (!status) return setError('اختار حالة الصلاة');
    if (NEEDS_REASON.includes(status) && !reason) return setError('اختار السبب');
    if (askReason && reason === 'other' && !note.trim()) return setError('اكتب السبب');
    const body = { prayer: prayer.key, status };
    if (askReason && reason) {
      body.reason = reason;
      if (reason === 'other') body.reason_note = note.trim();
    }
    setBusy(true); setError('');
    try { await prayersApi.log(body); onSaved(); } catch (e) { setError(e.message); setBusy(false); }
  };

  return (
    <Modal title={`تسجيل صلاة ${prayer.name}`} onClose={onClose}>
      <div className="stack">
        <div className="status-grid">
          {entries.map(([k, v]) => {
            const ok = available(k);
            return (
              <button key={k} type="button" disabled={!ok} className={`status-opt ${status === k ? 'on' : ''}`} onClick={() => { setStatus(k); setError(''); }}>
                <Icon name={v.icon} size={22} />
                <strong>{v.label}</strong>
                <span className="small muted">{!ok && (isNow ? 'بعد خروج الوقت' : 'وقتها خلص')}</span>
              </button>
            );
          })}
        </div>

        {askReason && (
          <div className="field">
            <label>{NEEDS_REASON.includes(status) ? 'السبب' : 'السبب (اختياري)'}</label>
            <div className="row wrap" style={{ gap: 8 }}>
              {Object.entries(REASONS).map(([k, label]) => (
                <button key={k} type="button" className={`chip ${reason === k ? 'on' : ''}`} onClick={() => setReason(reason === k && !NEEDS_REASON.includes(status) ? '' : k)}>{label}</button>
              ))}
            </div>
          </div>
        )}
        {askReason && reason === 'other' && (
          <div className="field">
            <label>اكتب السبب</label>
            <textarea className="textarea" maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
        )}
        {error && <div className="form-error" role="alert">{error}</div>}
        <button className="btn btn-block" onClick={submit} disabled={busy}>{busy ? <span className="spinner" /> : 'حفظ'}</button>
        {prayer.status && <p className="small muted center">ممكن تعدّل التسجيل في أول 10 دقايق، أو تحوّل "فائتة" إلى "قضاء".</p>}
      </div>
    </Modal>
  );
}
