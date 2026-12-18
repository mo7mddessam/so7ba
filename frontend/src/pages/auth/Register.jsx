import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthShell, { Field } from './AuthShell.jsx';
import PasswordInput from './PasswordInput.jsx';
import GoogleButton from './GoogleButton.jsx';
import { authApi } from '../../api/index.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { rules } from '../../utils/validators.js';

export default function Register() {
  const navigate = useNavigate();
  const { loginWithGoogle } = useAuth();
  const [form, setForm] = useState({ display_name: '', email: '', password: '', gender: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    const errs = {
      display_name: rules.name(form.display_name),
      email: rules.email(form.email),
      password: rules.password8(form.password),
      gender: rules.gender(form.gender),
    };
    setErrors(errs);
    if (Object.values(errs).some(Boolean)) return;
    setBusy(true); setError('');
    try {
      await authApi.register({ ...form, display_name: form.display_name.trim(), email: form.email.trim() });
      navigate('/verify-email', { state: { email: form.email.trim(), fresh: true } });
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  const google = async (idToken) => {
    setBusy(true); setError('');
    try { await loginWithGoogle(idToken); navigate('/', { replace: true }); } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  return (
    <AuthShell title="انضم لصحبة" subtitle="أنشئ حسابك وابدأ رحلتك مع أصحابك">
      <form className="stack" onSubmit={submit} noValidate>
        {error && <div className="form-error" role="alert">{error}</div>}
        <Field label="الاسم" error={errors.display_name}>
          <input className={`input ${errors.display_name ? 'invalid' : ''}`} value={form.display_name} onChange={(e) => set('display_name')(e.target.value)} maxLength={50} autoComplete="name" />
        </Field>
        <Field label="الإيميل" error={errors.email}>
          <input className={`input input-ltr ${errors.email ? 'invalid' : ''}`} type="email" autoComplete="email" value={form.email} onChange={(e) => set('email')(e.target.value)} placeholder="name@example.com" />
        </Field>
        <Field label="كلمة السر" error={errors.password} hint="8 حروف على الأقل">
          <PasswordInput value={form.password} onChange={set('password')} invalid={errors.password} autoComplete="new-password" />
        </Field>
        <Field label="النوع" error={errors.gender} hint="مينفعش يتغير بعد التسجيل، وبيحدد الجروبات المتاحة ونظام النقاط">
          <div className="seg">
            <button type="button" className={form.gender === 'male' ? 'on' : ''} onClick={() => set('gender')('male')}>ذكر</button>
            <button type="button" className={form.gender === 'female' ? 'on' : ''} onClick={() => set('gender')('female')}>أنثى</button>
          </div>
        </Field>
        <button className="btn btn-block" disabled={busy}>{busy ? <span className="spinner" /> : 'إنشاء الحساب'}</button>
        <GoogleButton onToken={google} onError={setError} />
        <div className="center small">عندك حساب؟ <Link to="/login">سجّل دخولك</Link></div>
      </form>
    </AuthShell>
  );
}
