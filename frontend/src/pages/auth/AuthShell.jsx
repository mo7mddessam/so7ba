import Logo from '../../components/Logo.jsx';
import ThemeToggle from '../../components/ThemeToggle.jsx';
import DevCredit from '../../components/DevCredit.jsx';

export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="auth-wrap">
      <div className="auth-top"><ThemeToggle /></div>
      <div className="auth-card">
        <Logo size="lg" />
        <h1 className="center" style={{ fontSize: '1.3rem', marginTop: 6 }}>{title}</h1>
        <p className="auth-sub">{subtitle}</p>
        {children}
      </div>
      <p className="auth-tagline">الصحبة أولاً، والرحلة الجماعية هي الأساس، والمنافسة مجرد وسيلة تشجعنا نكمل مع بعض.</p>
      <DevCredit />
    </div>
  );
}

export function Field({ label, error, hint, children }) {
  return (
    <div className="field">
      {label && <label>{label}</label>}
      {children}
      {error ? <span className="field-error">{error}</span> : hint ? <span className="field-hint">{hint}</span> : null}
    </div>
  );
}
