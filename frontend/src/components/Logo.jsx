// Arabic wordmark only — bold geometric Cairo, deep green (light) / soft green (dark).
export default function Logo({ size = 'md', className = '' }) {
  return <span className={`logo ${size === 'lg' ? 'logo-lg' : ''} ${className}`} aria-label="صحبة">صحبة</span>;
}
