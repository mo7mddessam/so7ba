import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthShell, { Field } from './AuthShell.jsx';
import PasswordInput from './PasswordInput.jsx';
import { authApi } from '../../api/index.js';
import { useToast } from '../../context/ToastContext.jsx';
import { rules } from '../../utils/validators.js';

export default function ResetPassword() {
  const loc = useLocation();
  const navigate = useNavigate();
  const toast = useToast();
  const [form, setForm] = useState({ email: loc.state?.email || '', code: '', password: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    const errs = { email: rules.email(form.email), code: rules.code6(form.code), password: rules.password72(form.password) };
    setErrors(errs);
    if (Object.values(errs).some(Boolean)) return;
    setBusy(true); setError('');
    try {
      await authApi.resetPassword({ email: form.email.trim(), code: form.code, password: form.password });
      toast.success('تم تغيير كلمة السر، سجّل دخولك');
      navigate('/login', { replace: true });
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  return (
    <AuthShell title="كلمة سر جديدة" subtitle="اكتب الكود اللي وصلك وكلمة السر الجديدة">
      <form className="stack" onSubmit={submit} noValidate>
        {loc.state?.sent && <div className="form-ok">لو الإيميل مسجل، هيوصلك كود صالح 10 دقايق.</div>}
        {error && <div className="form-error" role="alert">{error}</div>}
        <Field label="الإيميل" error={errors.email}>
          <input className={`input input-ltr ${errors.email ? 'invalid' : ''}`} type="email" value={form.email} onChange={(e) => set('email')(e.target.value)} />
        </Field>
        <Field label="الكود" error={errors.code}>
          <input className={`input input-code ${errors.code ? 'invalid' : ''}`} inputMode="numeric" maxLength={6} value={form.code}
            onChange={(e) => set('code')(e.target.value.replace(/\D/g, ''))} placeholder="000000" autoComplete="one-time-code" />
        </Field>
        <Field label="كلمة السر الجديدة" error={errors.password} hint="من 8 إلى 72 حرف">
          <PasswordInput value={form.password} onChange={set('password')} invalid={errors.password} autoComplete="new-password" />
        </Field>
        <button className="btn btn-block" disabled={busy}>{busy ? <span className="spinner" /> : 'تغيير كلمة السر'}</button>
        <div className="center small"><Link to="/login">الرجوع لتسجيل الدخول</Link></div>
      </form>
    </AuthShell>
  );
}
