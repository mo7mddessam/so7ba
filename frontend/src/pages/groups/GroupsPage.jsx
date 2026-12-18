import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/Icon.jsx';
import Modal from '../../components/Modal.jsx';
import { EmptyState, ErrorState, SkeletonCard } from '../../components/States.jsx';
import { Field } from '../auth/AuthShell.jsx';
import { useGroups } from '../../context/GroupsContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { groupsApi, prayersApi } from '../../api/index.js';
import { ROLE_LABEL } from '../../utils/constants.js';
import { initials } from '../../utils/format.js';
import { isRecorded } from '../home/GroupCards.jsx';
import { PRAYERS } from '../../utils/constants.js';

function GroupCard({ g, i }) {
  const state = useAsync(() => prayersApi.group(g.id), [g.id]);
  const d = state.data;
  const total = d?.members.length || 0;
  const recorded = d ? PRAYERS.reduce((s, p) => s + d.members.filter((m) => isRecorded(m.prayers[p.key])).length, 0) : 0;
  const pct = total ? recorded / (total * 5) : 0;
  return (
    <Link to={`/groups/${g.id}`} className="group-card appear" style={{ animationDelay: `${i * 60}ms` }}>
      <div className="group-cover" style={g.image_url ? { backgroundImage: `url(${g.image_url})` } : undefined}>
        {!g.image_url && <span className="cover-initials">{initials(g.name)}</span>}
        <span className="badge badge-gold cover-role">{ROLE_LABEL[g.role]}</span>
      </div>
      <div className="group-body">
        <div className="row-between">
          <h3>{g.name}</h3>
          {g.member_count != null && <span className="muted small"><Icon name="users" size={14} /> <span className="num">{g.member_count}</span></span>}
        </div>
        {g.description && <p className="muted small clamp">{g.description}</p>}
        <div className="small muted">
          {state.loading ? 'جاري التحميل…' : d ? <><strong className="num" style={{ color: 'var(--text)' }}>{recorded}</strong> صلاة مسجلة اليوم من <span className="num">{total * 5}</span></> : ''}
        </div>
        <div className="progress"><span style={{ width: `${pct * 100}%` }} /></div>
      </div>
    </Link>
  );
}

function CreateModal({ onClose, onCreated }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState(null);
  const toast = useToast();

  const submit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return setError('اكتب اسم الجروب');
    setBusy(true); setError('');
    try {
      const body = { name: name.trim() };
      if (description.trim()) body.description = description.trim();
      setCreated(await groupsApi.create(body));
      onCreated();
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  const copy = async () => {
    try { await navigator.clipboard.writeText(created.invite_code); toast.success('تم نسخ الكود'); } catch { toast.error('تعذر النسخ'); }
  };

  if (created) {
    return (
      <Modal title="تم إنشاء الجروب 🎉" onClose={onClose}>
        <div className="stack center">
          <p>ابعت كود الدعوة ده لأصحابك — هيحتاجوا موافقتك عشان يدخلوا.</p>
          <div className="invite-code num">{created.invite_code}</div>
          <button className="btn btn-soft" onClick={copy}><Icon name="copy" size={18} /> نسخ الكود</button>
          <Link className="btn" to={`/groups/${created.id}`} onClick={onClose}>افتح الجروب</Link>
        </div>
      </Modal>
    );
  }
  return (
    <Modal title="إنشاء جروب جديد" onClose={onClose}>
      <form className="stack" onSubmit={submit}>
        {error && <div className="form-error">{error}</div>}
        <Field label="اسم الجروب"><input className="input" maxLength={80} value={name} onChange={(e) => setName(e.target.value)} autoFocus /></Field>
        <Field label="وصف (اختياري)" hint={`${description.length}/300`}><textarea className="textarea" maxLength={300} value={description} onChange={(e) => setDescription(e.target.value)} /></Field>
        <button className="btn btn-block" disabled={busy}>{busy ? <span className="spinner" /> : 'إنشاء'}</button>
      </form>
    </Modal>
  );
}

function JoinModal({ onClose }) {
  const [code, setCode] = useState('');
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(null);

  const lookup = async (e) => {
    e.preventDefault();
    if (!code.trim()) return setError('اكتب كود الدعوة');
    setBusy(true); setError('');
    try { setPreview(await groupsApi.preview(code.trim())); } catch (err) { setPreview(null); setError(err.message); } finally { setBusy(false); }
  };
  const join = async () => {
    setBusy(true); setError('');
    try { setSent(await groupsApi.join(code.trim())); } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  if (sent) {
    return (
      <Modal title="تم إرسال الطلب" onClose={onClose}>
        <div className="stack center">
          <div className="icon-wrap" style={{ margin: '0 auto', width: 72, height: 72, borderRadius: '50%', background: 'var(--primary-soft)', display: 'grid', placeItems: 'center', color: 'var(--accent-text)' }}><Icon name="check" size={34} /></div>
          <p>طلبك للانضمام لـ «{sent.group}» اتبعت. هتوصلك إشعار لما المشرف يرد.</p>
          <button className="btn" onClick={onClose}>تمام</button>
        </div>
      </Modal>
    );
  }
  return (
    <Modal title="الانضمام لجروب" onClose={onClose}>
      <div className="stack">
        <form className="row" onSubmit={lookup} style={{ alignItems: 'flex-end' }}>
          <div className="grow"><Field label="كود الدعوة"><input className="input input-ltr" maxLength={12} value={code} onChange={(e) => { setCode(e.target.value.toUpperCase()); setPreview(null); }} placeholder="XXXXXXXXXX" /></Field></div>
          <button className="btn btn-soft" disabled={busy}>معاينة</button>
        </form>
        {error && <div className="form-error" role="alert">{error}</div>}
        {preview && (
          <div className="card card-soft stack-sm">
            <h3>{preview.name}</h3>
            {preview.description && <p className="muted">{preview.description}</p>}
            {preview.penalties ? (
              <div className="small">
                <strong>نظام العقوبات:</strong> <span className="num">{preview.penalties.amount}</span> عن كل صلاة فائتة
                {preview.penalties.for_alone ? '، وعن الصلاة المنفردة' : ''}
                {preview.penalties.for_unlogged ? '، وعن الصلاة غير المسجلة' : ''}
                {' '}— وقت الحساب <span className="num">{preview.penalties.time}</span>
                {preview.penalties.visible_to_all ? ' (ظاهرة للجميع)' : ''}
              </div>
            ) : <p className="small muted">مفيش عقوبات في الجروب ده.</p>}
            <button className="btn btn-block" onClick={join} disabled={busy}>{busy ? <span className="spinner" /> : 'إرسال طلب انضمام'}</button>
          </div>
        )}
      </div>
    </Modal>
  );
}

export default function GroupsPage() {
  const { groups, loading, error, reload } = useGroups();
  const [modal, setModal] = useState(null);
  return (
    <div className="stack">
      <div className="page-head row-between">
        <div><h1>مجموعاتي</h1><p>رحلتنا أحلى مع بعض</p></div>
        <div className="row">
          <button className="btn btn-soft btn-sm" onClick={() => setModal('join')}><Icon name="link" size={16} /> انضمام</button>
          <button className="btn btn-sm" onClick={() => setModal('create')}><Icon name="plus" size={16} /> جروب جديد</button>
        </div>
      </div>

      {loading && !groups.length ? (
        <div className="grid-auto"><SkeletonCard h={200} /><SkeletonCard h={200} /></div>
      ) : error && !groups.length ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !groups.length ? (
        <div className="card">
          <EmptyState icon="users" title="لسه مفيش جروبات"
            action={<div className="row"><button className="btn" onClick={() => setModal('create')}>إنشاء جروب</button><button className="btn btn-ghost" onClick={() => setModal('join')}>عندي كود</button></div>} />
        </div>
      ) : (
        <div className="grid-auto">{groups.map((g, i) => <GroupCard key={g.id} g={g} i={i} />)}</div>
      )}

      {modal === 'create' && <CreateModal onClose={() => setModal(null)} onCreated={reload} />}
      {modal === 'join' && <JoinModal onClose={() => setModal(null)} />}
    </div>
  );
}
