import { initials } from '../utils/format.js';

export default function Avatar({ name, url, size = '', className = '' }) {
  const cls = `avatar ${size ? `avatar-${size}` : ''} ${className}`;
  if (url) return <img className={cls} src={url} alt={name || ''} loading="lazy" />;
  return <span className={cls} aria-label={name}>{initials(name)}</span>;
}
