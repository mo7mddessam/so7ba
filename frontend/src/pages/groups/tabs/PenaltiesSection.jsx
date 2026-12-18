import { useState } from 'react';
import Icon from '../../../components/Icon.jsx';
import Modal from '../../../components/Modal.jsx';
import { Async, EmptyState, SkeletonCard } from '../../../components/States.jsx';
import { useAsync } from '../../../hooks/useAsync.js';
import { useAuth } from '../../../context/AuthContext.jsx';
import { useToast } from '../../../context/ToastContext.jsx';
import { groupsApi } from '../../../api/index.js';
import { PENALTY_STATUS, PRAYER_NAME } from '../../../utils/constants.js';
import { dateAr } from '../../../utils/format.js';

function ExcuseModal({ groupId, penalty, onClose, onDone }) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    if (text.trim().length < 3) return setError('العذر لازم يكون 3 حروف على الأقل');
    setBusy(true); setError('');
    try { await groupsApi.penaltyExcuse(groupId, penalty.id, text.trim()); onDone(); onClose(); } catch (e) { setError(e.message); setBusy(false); }
  };
  return (
    <Modal title="إرسال عذر" onClose={onClose}>
      <div className="stack">
        <textarea className="textarea" maxLength={300} value={text} onChange={(e) => setText(e.target.value)} placeholder="اكتب عذرك…" />
        {error && <div className="form-error">{error}</div>}
        <button className="btn btn-block" onClick={submit} disabled={busy}>{busy ? <span className="spinner" /> : 'إرسال'}</button>
      </div>
    </Modal>
  );
}

export default function PenaltiesSection({ groupId, isAdmin }) {
  const { user } = useAuth();
  const toast = useToast();
  const state = useAsync(() => groupsApi.penalties(groupId), [groupId]);
  const [excuse, setExcuse] = useState(null);
  const [busy, setBusy] = useState('');

  const run = async (id, fn, msg) => {
    setBusy(id);
    try { await fn(); toast.success(msg); await state.reload(); } catch (e) { toast.error(e.message); } finally { setBusy(''); }
  };

  return (
    <Async state={state} skeleton={<SkeletonCard lines={3} />}>
      {(list) => (
        <div className="card appear">
          <div className="card-title"><h3><Icon name="alert" size={20} /> العقوبات</h3>{list.length > 0 && <span className="badge num">{list.length}</span>}</div>
          {list.length ? list.map((p) => {
            const mine = p.user_id === user?.id;
            return (
              <div key={p.id} className="penalty-row">
                <div className="row-between">
                  <strong>{p.name}{mine ? ' (أنت)' : ''}</strong>
                  <span className={`badge ${p.status === 'pending' ? 'badge-danger' : p.status === 'review' ? 'badge-gold' : ''}`}>{PENALTY_STATUS[p.status] || p.status}</span>
                </div>
                <div className="muted small">{PRAYER_NAME[p.prayer] || p.prayer} · {dateAr(p.date)} · <span className="num">{p.amount}</span></div>
                {p.excuse && <p className="small excuse">«{p.excuse}»</p>}
                <div className="row wrap" style={{ gap: 8, marginTop: 6 }}>
                  {mine && p.status === 'pending' && (
                    <>
                      <button className="btn btn-sm" disabled={busy === p.id} onClick={() => run(p.id, () => groupsApi.penaltyDone(groupId, p.id), 'تم تسجيل التنفيذ')}>تم التنفيذ</button>
                      <button className="btn btn-sm btn-ghost" onClick={() => setExcuse(p)}>إرسال عذر</button>
                    </>
                  )}
                  {isAdmin && p.status === 'review' && (
                    <>
                      <button className="btn btn-sm" disabled={busy === p.id} onClick={() => run(p.id, () => groupsApi.penaltyReview(groupId, p.id, true), 'تم قبول العذر')}>قبول العذر</button>
                      <button className="btn btn-sm btn-danger" disabled={busy === p.id} onClick={() => run(p.id, () => groupsApi.penaltyReview(groupId, p.id, false), 'تم رفض العذر')}>رفض</button>
                    </>
                  )}
                </div>
              </div>
            );
          }) : <EmptyState icon="check" title="مفيش عقوبات" />}
          {excuse && <ExcuseModal groupId={groupId} penalty={excuse} onClose={() => setExcuse(null)} onDone={() => { toast.success('تم إرسال العذر'); state.reload(); }} />}
        </div>
      )}
    </Async>
  );
}
