import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthShell, { Field } from './AuthShell.jsx';
import { authApi } from '../../api/index.js';
import { rules } from '../../utils/validators.js';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [err, setErr] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const m = rules.email(email);
    setErr(m);
    if (m) return;
    setBusy(true); setError('');
    try {
      await authApi.forgotPassword(email.trim());
      navigate('/reset-password', { state: { email: email.trim(), sent: true } });
    } catch (e2) { setError(e2.message); } finally { setBusy(false); }
  };

  return (
    <AuthShell title="نسيت كلمة السر؟" subtitle="اكتب إيميلك وهنبعتلك كود لتغيير كلمة السر">
      <form className="stack" onSubmit={submit} noValidate>
        {error && <div className="form-error" role="alert">{error}</div>}
        <Field label="الإيميل" error={err}>
          <input className={`input input-ltr ${err ? 'invalid' : ''}`} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </Field>
        <button className="btn btn-block" disabled={busy}>{busy ? <span className="spinner" /> : 'إرسال الكود'}</button>
        <div className="center small"><Link to="/login">الرجوع لتسجيل الدخول</Link></div>
      </form>
    </AuthShell>
  );
}
