import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../../../components/Icon.jsx';
import ConfirmModal from '../../../components/ConfirmModal.jsx';
import ImagePicker from '../../../components/ImagePicker.jsx';
import { Field } from '../../auth/AuthShell.jsx';
import PenaltiesSection from './PenaltiesSection.jsx';
import { useToast } from '../../../context/ToastContext.jsx';
import { useGroups } from '../../../context/GroupsContext.jsx';
import { groupsApi } from '../../../api/index.js';
import { dateAr } from '../../../utils/format.js';

function useSave(fn, okMsg) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const run = async (e) => {
    e?.preventDefault();
    setBusy(true); setError('');
    try { await fn(); toast.success(okMsg); } catch (err) { setError(err.message); } finally { setBusy(false); }
  };
  return { run, busy, error };
}

const Submit = ({ busy, label = 'حفظ' }) => <button className="btn btn-sm" disabled={busy} style={{ alignSelf: 'flex-start' }}>{busy ? <span className="spinner" /> : label}</button>;

function EditSection({ group, reloadGroup }) {
  const { reload } = useGroups();
  const [name, setName] = useState(group.name);
  const [desc, setDesc] = useState(group.description || '');
  const save = useSave(async () => {
    if (!name.trim()) throw new Error('اكتب اسم الجروب');
    await groupsApi.update(group.id, { name: name.trim(), description: desc.trim() });
    await Promise.all([reloadGroup(), reload()]);
  }, 'تم حفظ بيانات الجروب');
  return (
    <form className="card stack appear" onSubmit={save.run}>
      <h3><Icon name="edit" size={20} /> بيانات الجروب</h3>
      <div className="row">
        <div className="group-hero-img sm" style={group.image_url ? { backgroundImage: `url(${group.image_url})` } : undefined} />
        <ImagePicker label="صورة الجروب" onPick={async (f) => { await groupsApi.uploadImage(group.id, f); await Promise.all([reloadGroup(), reload()]); }} />
      </div>
      {save.error && <div className="form-error">{save.error}</div>}
      <Field label="الاسم"><input className="input" maxLength={80} value={name} onChange={(e) => setName(e.target.value)} /></Field>
      <Field label="الوصف" hint={`${desc.length}/300`}><textarea className="textarea" maxLength={300} value={desc} onChange={(e) => setDesc(e.target.value)} /></Field>
      <Submit busy={save.busy} />
    </form>
  );
}

function PrizeSection({ group, reloadGroup }) {
  const [prize, setPrize] = useState(group.monthly_prize || '');
  const save = useSave(async () => { await groupsApi.setPrize(group.id, prize.trim()); await reloadGroup(); }, 'تم حفظ الجائزة');
  return (
    <form className="card stack appear" onSubmit={save.run}>
      <h3><Icon name="gift" size={20} /> جائزة الشهر</h3>
      {save.error && <div className="form-error">{save.error}</div>}
      <Field label="الجائزة (رمزية)" hint="بتظهر لكل الأعضاء في صفحة الترتيب الشهري"><input className="input" maxLength={200} value={prize} onChange={(e) => setPrize(e.target.value)} /></Field>
      <Submit busy={save.busy} />
    </form>
  );
}

function PenaltySettingsSection({ group, reloadGroup }) {
  const [amount, setAmount] = useState(group.penalty_amount ?? '');
  const [time, setTime] = useState(group.penalty_time || '');
  const [pub, setPub] = useState(Boolean(group.penalties_public));
  const [alone, setAlone] = useState(Boolean(group.penalize_alone));
  const [unlogged, setUnlogged] = useState(Boolean(group.penalize_unlogged));
  const save = useSave(async () => {
    const n = amount === '' ? null : Number(amount);
    if (n !== null && (!Number.isInteger(n) || n <= 0)) throw new Error('قيمة العقوبة لازم تكون رقم صحيح أكبر من صفر');
    if (n && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) throw new Error('حدد وقت حساب العقوبة');
    const body = { penalty_amount: n, penalties_public: pub, penalize_alone: alone, penalize_unlogged: unlogged };
    if (time) body.penalty_time = time;
    await groupsApi.penaltySettings(group.id, body);
    await reloadGroup();
  }, 'تم حفظ إعدادات العقوبات');
  return (
    <form className="card stack appear" onSubmit={save.run}>
      <h3><Icon name="alert" size={20} /> إعدادات العقوبات</h3>
      {save.error && <div className="form-error">{save.error}</div>}
      <div className="grid-2">
        <Field label="قيمة العقوبة لكل صلاة" hint="فاضي = بدون عقوبات"><input className="input input-ltr" inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ''))} /></Field>
        <Field label="وقت الحساب يوميًا"><input className="input input-ltr" type="time" value={time} onChange={(e) => setTime(e.target.value)} /></Field>
      </div>
      <label className="switch"><span>العقوبات ظاهرة لكل الأعضاء</span><input type="checkbox" checked={pub} onChange={(e) => setPub(e.target.checked)} /></label>
      <label className="switch"><span>عقوبة على الصلاة المنفردة (للرجال)</span><input type="checkbox" checked={alone} onChange={(e) => setAlone(e.target.checked)} /></label>
      <label className="switch"><span>عقوبة على الصلاة غير المسجلة</span><input type="checkbox" checked={unlogged} onChange={(e) => setUnlogged(e.target.checked)} /></label>
      <Submit busy={save.busy} />
    </form>
  );
}

function VacationSection({ group, isAdmin, reloadGroup }) {
  const toast = useToast();
  const [days, setDays] = useState('');
  const [max, setMax] = useState(group.max_vacation_days ?? 14);
  const [confirm, setConfirm] = useState(false);
  const v = group.my_vacation;
  const start = useSave(async () => {
    const n = Number(days);
    if (!Number.isInteger(n) || n < 1) throw new Error('اكتب عدد أيام صحيح');
    await groupsApi.startVacation(group.id, n);
    setDays('');
    await reloadGroup();
  }, 'بدأت إجازتك 🌴');
  const saveMax = useSave(async () => {
    const n = Number(max);
    if (!Number.isInteger(n) || n < 0 || n > 365) throw new Error('القيمة من 0 إلى 365');
    await groupsApi.vacationSettings(group.id, n);
    await reloadGroup();
  }, 'تم حفظ الحد الأقصى للإجازة');
  return (
    <div className="card stack appear">
      <h3><Icon name="palm" size={20} /> الإجازة</h3>
      <p className="muted small">الحد الأقصى: <span className="num">{group.max_vacation_days}</span> يوم.</p>
      {v ? (
        <div className="stack-sm">
          <div className="form-ok">إجازتك شغالة من {dateAr(v.start_date)} إلى {dateAr(v.end_date)}</div>
          <button className="btn btn-sm btn-ghost" style={{ alignSelf: 'flex-start' }} onClick={() => setConfirm(true)}>إنهاء الإجازة</button>
        </div>
      ) : (
        <form className="row" onSubmit={start.run} style={{ alignItems: 'flex-end' }}>
          <div className="grow"><Field label="عدد الأيام"><input className="input input-ltr" inputMode="numeric" value={days} onChange={(e) => setDays(e.target.value.replace(/\D/g, ''))} /></Field></div>
          <button className="btn btn-sm" disabled={start.busy}>ابدأ الإجازة</button>
        </form>
      )}
      {start.error && <div className="form-error">{start.error}</div>}
      {isAdmin && (
        <form className="row" onSubmit={saveMax.run} style={{ alignItems: 'flex-end', borderTop: '1px solid var(--border)', paddingTop: 12 }}>
          <div className="grow"><Field label="أقصى مدة إجازة (بالأيام)"><input className="input input-ltr" inputMode="numeric" value={max} onChange={(e) => setMax(e.target.value.replace(/\D/g, ''))} /></Field></div>
          <button className="btn btn-sm btn-soft" disabled={saveMax.busy}>حفظ</button>
        </form>
      )}
      {saveMax.error && <div className="form-error">{saveMax.error}</div>}
      {confirm && <ConfirmModal title="إنهاء الإجازة" message="تأكيد إنهاء إجازتك؟" onClose={() => setConfirm(false)}
        onConfirm={async () => { await groupsApi.endVacation(group.id); toast.success('تم إنهاء الإجازة'); await reloadGroup(); }} />}
    </div>
  );
}

function Danger({ group, isOwner }) {
  const navigate = useNavigate();
  const toast = useToast();
  const { reload } = useGroups();
  const [modal, setModal] = useState(null);
  const done = async (msg) => { toast.success(msg); await reload(); navigate('/groups', { replace: true }); };
  return (
    <div className="card stack appear">
      <h3 style={{ color: 'var(--danger)' }}>منطقة الحذر</h3>
      {isOwner ? (
        <>
          <button className="btn btn-danger" onClick={() => setModal('delete')}><Icon name="trash" size={18} /> حذف الجروب نهائيًا</button>
        </>
      ) : (
        <button className="btn btn-danger" onClick={() => setModal('leave')}><Icon name="logout" size={18} /> الخروج من الجروب</button>
      )}
      {modal === 'leave' && <ConfirmModal danger title="الخروج من الجروب" message={`هتخرج من «${group.name}». تقدر ترجع تاني بكود دعوة.`} confirmLabel="خروج"
        onClose={() => setModal(null)} onConfirm={async () => { await groupsApi.leave(group.id); await done('خرجت من الجروب'); }} />}
      {modal === 'delete' && <ConfirmModal danger title="حذف الجروب" message={`حذف «${group.name}» هيمسح كل بياناته لكل الأعضاء ومينفعش التراجع. متأكد؟`} confirmLabel="احذف نهائيًا"
        onClose={() => setModal(null)} onConfirm={async () => { await groupsApi.remove(group.id); await done('تم حذف الجروب'); }} />}
    </div>
  );
}

export default function SettingsTab({ group, groupId, isAdmin, isOwner, reloadGroup }) {
  return (
    <div className="stack">
      {isAdmin && <EditSection group={group} reloadGroup={reloadGroup} />}
      <VacationSection group={group} isAdmin={isAdmin} reloadGroup={reloadGroup} />
      <PenaltiesSection groupId={groupId} isAdmin={isAdmin} />
      {isAdmin && <PenaltySettingsSection group={group} reloadGroup={reloadGroup} />}
      {isAdmin && <PrizeSection group={group} reloadGroup={reloadGroup} />}
      <Danger group={group} isOwner={isOwner} />
    </div>
  );
}
