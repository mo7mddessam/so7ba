import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import AuthShell, { Field } from './AuthShell.jsx';
import PasswordInput from './PasswordInput.jsx';
import GoogleButton from './GoogleButton.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { rules } from '../../utils/validators.js';

export default function Login() {
  const { login, loginWithGoogle, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const loc = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (isAuthenticated) return <Navigate to={loc.state?.from || '/'} replace />;

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    const errs = { email: rules.email(form.email), password: form.password ? '' : 'اكتب كلمة السر' };
    setErrors(errs);
    if (errs.email || errs.password) return;
    setBusy(true); setError('');
    try {
      await login(form.email.trim(), form.password);
      navigate(loc.state?.from || '/', { replace: true });
    } catch (err) {
      if (err.status === 403 && err.raw === 'Email not verified') {
        navigate('/verify-email', { replace: true, state: { email: form.email.trim() } });
        return;
      }
      setError(err.message);
    } finally { setBusy(false); }
  };

  const google = async (idToken) => {
    setBusy(true); setError('');
    try { await loginWithGoogle(idToken); navigate('/', { replace: true }); } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  return (
    <AuthShell title="أهلاً بعودتك" subtitle="سجّل دخولك وكمّل رحلتك مع صحبتك">
      <form className="stack" onSubmit={submit} noValidate>
        {error && <div className="form-error" role="alert">{error}</div>}
        <Field label="الإيميل" error={errors.email}>
          <input className={`input input-ltr ${errors.email ? 'invalid' : ''}`} type="email" autoComplete="email" value={form.email} onChange={(e) => set('email')(e.target.value)} placeholder="name@example.com" />
        </Field>
        <Field label="كلمة السر" error={errors.password}>
          <PasswordInput value={form.password} onChange={set('password')} invalid={errors.password} />
        </Field>
        <button className="btn btn-block" disabled={busy}>{busy ? <span className="spinner" /> : 'تسجيل الدخول'}</button>
        <GoogleButton onToken={google} onError={setError} />
        <div className="auth-links">
          <Link to="/forgot-password">نسيت كلمة السر؟</Link>
          <Link to="/register">إنشاء حساب جديد</Link>
        </div>
      </form>
    </AuthShell>
  );
}
