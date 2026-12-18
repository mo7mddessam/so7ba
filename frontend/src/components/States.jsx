import Icon from './Icon.jsx';

export function Skeleton({ h = 16, w = '100%', r, style }) {
  return <div className="skeleton" style={{ height: h, width: w, borderRadius: r, ...style }} />;
}

export function SkeletonCard({ lines = 3, h = 120 }) {
  return (
    <div className="card stack-sm" aria-busy="true">
      <Skeleton h={20} w="45%" />
      {Array.from({ length: lines }).map((_, i) => <Skeleton key={i} h={14} w={`${90 - i * 12}%`} />)}
      <Skeleton h={h - 80 > 0 ? h - 80 : 10} />
    </div>
  );
}

export function EmptyState({ icon = 'leaf', title, text, action }) {
  return (
    <div className="empty">
      <div className="icon-wrap"><Icon name={icon} size={32} /></div>
      <h3>{title}</h3>
      {text && <p className="muted">{text}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="error-state card">
      <div className="icon-wrap"><Icon name="alert" size={32} /></div>
      <h3>حصلت مشكلة</h3>
      <p className="muted">{message || 'تعذر تحميل البيانات'}</p>
      {onRetry && <button className="btn btn-soft" onClick={onRetry}><Icon name="refresh" size={18} /> حاول تاني</button>}
    </div>
  );
}

/** Shows skeleton / error / children depending on an useAsync state. */
export function Async({ state, skeleton, children }) {
  if (state.loading && !state.data) return skeleton || <SkeletonCard />;
  if (state.error && !state.data) return <ErrorState message={state.error.message} onRetry={state.reload} />;
  return children(state.data);
}
