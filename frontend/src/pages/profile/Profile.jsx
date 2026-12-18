import { useState } from 'react';
import Icon from '../../components/Icon.jsx';
import Avatar from '../../components/Avatar.jsx';
import ImagePicker from '../../components/ImagePicker.jsx';
import ConfirmModal from '../../components/ConfirmModal.jsx';
import ProgressRing from '../../components/ProgressRing.jsx';
import Modal from '../../components/Modal.jsx';
import StreakCard from '../../components/progress/StreakCard.jsx';
import TreeCard from '../../components/progress/TreeCard.jsx';
import { Async, SkeletonCard } from '../../components/States.jsx';
import { Field } from '../auth/AuthShell.jsx';
import PasswordInput from '../auth/PasswordInput.jsx';
import Achievements from './Achievements.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { prayersApi, streakApi, treeApi, usersApi } from '../../api/index.js';
import { rules } from '../../utils/validators.js';

function EditProfile({ onClose }) {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const [name, setName] = useState(user.display_name);
  const [email, setEmail] = useState(user.email);
  const [gender, setGender] = useState('');
  const [cur, setCur] = useState('');
  const [pw, setPw] = useState('');
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const errs = { name: rules.name(name), email: rules.email(email), pw: pw ? rules.password8(pw) : '', cur: pw && !cur ? 'اكتب كلمة السر الحالية' : '' };
    setErrors(errs);
    if (Object.values(errs).some(Boolean)) return;
    const body = {};
    if (name.trim() !== user.display_name) body.display_name = name.trim();
    if (email.trim() !== user.email) body.email = email.trim();
    if (!user.gender && gender) body.gender = gender;
    if (pw) { body.password = pw; body.current_password = cur; }
    if (!Object.keys(body).length) return onClose();
    setBusy(true); setError('');
    try { setUser(await usersApi.update(body)); toast.success('تم حفظ التعديلات'); onClose(); } catch (err) { setError(err.message); setBusy(false); }
  };

  return (
    <Modal title="تعديل الحساب" onClose={onClose}>
      <form className="stack" onSubmit={submit} noValidate>
        {error && <div className="form-error" role="alert">{error}</div>}
        <Field label="الاسم" error={errors.name}><input className="input" maxLength={50} value={name} onChange={(e) => setName(e.target.value)} /></Field>
        <Field label="الإيميل" error={errors.email}><input className="input input-ltr" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
        {!user.gender && (
          <Field label="النوع" hint="مينفعش يتغير بعد ما تحدده">
            <div className="seg"><button type="button" className={gender === 'male' ? 'on' : ''} onClick={() => setGender('male')}>ذكر</button><button type="button" className={gender === 'female' ? 'on' : ''} onClick={() => setGender('female')}>أنثى</button></div>
          </Field>
        )}
        <div className="divider">تغيير كلمة السر (اختياري)</div>
        <Field label="كلمة السر الحالية" error={errors.cur}><PasswordInput value={cur} onChange={setCur} /></Field>
        <Field label="كلمة السر الجديدة" error={errors.pw} hint="8 حروف على الأقل"><PasswordInput value={pw} onChange={setPw} autoComplete="new-password" /></Field>
        <button className="btn btn-block" disabled={busy}>{busy ? <span className="spinner" /> : 'حفظ'}</button>
      </form>
    </Modal>
  );
}

function DeleteAccount({ onClose }) {
  const { logout } = useAuth();
  const [pw, setPw] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const go = async () => {
    if (!pw) return setError('اكتب كلمة السر');
    setBusy(true); setError('');
    try { await usersApi.remove(pw); logout(); } catch (e) { setError(e.message); setBusy(false); }
  };
  return (
    <Modal title="حذف الحساب" onClose={onClose}>
      <div className="stack">
        <p>هيتم حذف حسابك نهائيًا ومينفعش التراجع. اكتب كلمة السر للتأكيد.</p>
        <PasswordInput value={pw} onChange={setPw} />
        {error && <div className="form-error">{error}</div>}
        <button className="btn btn-danger btn-block" onClick={go} disabled={busy}>{busy ? <span className="spinner" /> : 'حذف حسابي نهائيًا'}</button>
      </div>
    </Modal>
  );
}

export default function Profile() {
  const { user, avatarUrl, setAvatarUrl, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const [modal, setModal] = useState(null);
  const [key, setKey] = useState(0);
  const streak = useAsync(() => streakApi.me(), [key]);
  const tree = useAsync(() => treeApi.me(), [key]);
  const today = useAsync(() => prayersApi.today(), []);
  const doneToday = today.data ? today.data.prayers.filter((p) => p.status).length : 0;

  return (
    <div className="stack">
      <div className="card profile-head appear">
        <Avatar name={user.display_name} url={avatarUrl} size="lg" />
        <div className="grow stack-sm">
          <h1 style={{ fontSize: '1.4rem' }}>{user.display_name}</h1>
          <span className="muted small" style={{ direction: 'ltr', textAlign: 'start' }}>{user.email}</span>
          <div className="row wrap" style={{ gap: 6 }}>
            {user.gender && <span className="badge">{user.gender === 'female' ? 'أنثى' : 'ذكر'}</span>}
          </div>
          <div className="row wrap" style={{ gap: 8 }}>
            <ImagePicker label="الصورة" onPick={async (f) => { const r = await usersApi.uploadAvatar(f); setAvatarUrl(r.url); }} />
            <button className="btn btn-sm btn-ghost" onClick={() => setModal('edit')}><Icon name="edit" size={16} /> تعديل</button>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <Async state={tree} skeleton={<SkeletonCard lines={2} />}>{(t) => <TreeCard tree={t} />}</Async>
        <div className="stack">
          <Async state={streak} skeleton={<SkeletonCard lines={2} />}>{(s) => <StreakCard streak={s} onChanged={() => setKey((k) => k + 1)} />}</Async>
          <div className="card row appear">
            <ProgressRing size={76} stroke={8} value={doneToday / 5} color="var(--primary-2)"><strong className="num">{doneToday}/5</strong></ProgressRing>
            <div className="grow"><h3>صلوات اليوم</h3></div>
          </div>
        </div>
      </div>

      <Async state={tree} skeleton={<SkeletonCard lines={3} />}>{(t) => <Achievements streak={streak.data} tree={t} />}</Async>

      <div className="card stack appear">
        <h3><Icon name="sliders" size={20} /> الإعدادات</h3>
        <Field label="المظهر">
          <div className="seg">
            <button className={theme === 'light' ? 'on' : ''} onClick={() => setTheme('light')}><Icon name="sun" size={16} /> فاتح</button>
            <button className={theme === 'dark' ? 'on' : ''} onClick={() => setTheme('dark')}><Icon name="moon" size={16} /> داكن</button>
          </div>
        </Field>
        <button className="btn btn-ghost" onClick={logout}><Icon name="logout" size={18} /> تسجيل الخروج</button>
        <button className="btn btn-danger" onClick={() => setModal('delete')}><Icon name="trash" size={18} /> حذف الحساب</button>
      </div>

      {modal === 'edit' && <EditProfile onClose={() => setModal(null)} />}
      {modal === 'delete' && <DeleteAccount onClose={() => setModal(null)} />}
    </div>
  );
}
