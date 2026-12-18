import { useState } from 'react';
import Icon from '../../components/Icon.jsx';

export default function PasswordInput({ value, onChange, invalid, autoComplete = 'current-password', placeholder }) {
  const [show, setShow] = useState(false);
  return (
    <div className="pw-wrap">
      <input className={`input input-ltr ${invalid ? 'invalid' : ''}`} type={show ? 'text' : 'password'} value={value}
        onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} placeholder={placeholder} />
      <button type="button" className="pw-toggle" onClick={() => setShow((s) => !s)} aria-label={show ? 'إخفاء' : 'إظهار'}>
        <Icon name={show ? 'eyeOff' : 'eye'} size={20} />
      </button>
    </div>
  );
}
