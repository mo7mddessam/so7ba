import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthShell, { Field } from './AuthShell.jsx';
import { authApi } from '../../api/index.js';
import { useToast } from '../../context/ToastContext.jsx';
import { rules } from '../../utils/validators.js';

export default function VerifyEmail() {
  const loc = useLocation();
  const navigate = useNavigate();
  const toast = useToast();
  const [email, setEmail] = useState(loc.state?.email || '');
  const [code, setCode] = useState('');
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [info, setInfo] = useState(loc.state?.fresh ? 'بعتنالك كود تأكيد على إيميلك، صالح 15 دقيقة.' : '');
  const [busy, setBusy] = useState(false);
  const [cool, setCool] = useState(0);

  useEffect(() => {
    if (cool <= 0) return undefined;
    const id = window.setTimeout(() => setCool((c) => c - 1), 1000);
    return () => window.clearTimeout(id);
  }, [cool]);

  const submit = async (e) => {
    e.preventDefault();
    const errs = { email: rules.email(email), code: rules.code6(code) };
    setErrors(errs);
    if (errs.email || errs.code) return;
    setBusy(true); setError('');
    try {
      await authApi.verifyEmail({ email: email.trim(), code });
      toast.success('تم تأكيد الإيميل، سجّل دخولك');
      navigate('/login', { replace: true });
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  const resend = async () => {
    const msg = rules.email(email);
    if (msg) return setErrors({ email: msg });
    setError('');
    try {
      await authApi.resendCode(email.trim());
      setInfo('لو الإيميل مسجل ولسه متأكدش، الكود الجديد في الطريق.');
      setCool(60);
    } catch (err) { setError(err.message); }
  };

  return (
    <AuthShell title="تأكيد الإيميل" subtitle="اكتب الكود المكوّن من 6 أرقام اللي وصلك">
      <form className="stack" onSubmit={submit} noValidate>
        {info && <div className="form-ok">{info}</div>}
        {error && <div className="form-error" role="alert">{error}</div>}
        <Field label="الإيميل" error={errors.email}>
          <input className="input input-ltr" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field label="كود التأكيد" error={errors.code}>
          <input className={`input input-code ${errors.code ? 'invalid' : ''}`} inputMode="numeric" maxLength={6} value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} placeholder="000000" autoComplete="one-time-code" />
        </Field>
        <button className="btn btn-block" disabled={busy}>{busy ? <span className="spinner" /> : 'تأكيد'}</button>
        <button type="button" className="btn btn-ghost btn-block" onClick={resend} disabled={cool > 0}>
          {cool > 0 ? `إعادة الإرسال بعد ${cool} ثانية` : 'إعادة إرسال الكود'}
        </button>
        <div className="center small"><Link to="/login">الرجوع لتسجيل الدخول</Link></div>
      </form>
    </AuthShell>
  );
}
