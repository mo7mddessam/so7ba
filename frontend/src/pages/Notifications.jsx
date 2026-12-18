import { useNavigate } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { EmptyState, ErrorState, SkeletonCard } from '../components/States.jsx';
import { useNotifications } from '../context/NotificationsContext.jsx';
import { describeNotification } from '../utils/notificationText.js';
import { relativeTime } from '../utils/format.js';

export default function Notifications() {
  const { items, unread, loading, error, reload, markRead, markAll } = useNotifications();
  const navigate = useNavigate();

  const open = (n) => {
    if (!n.read) markRead(n.id);
    const { groupId, type, fromId } = describeNotification(n);
    if (type === 'message' && groupId) return navigate(`/social?tab=messages&group=${groupId}${fromId ? `&with=${fromId}` : ''}`);
    if ((type === 'buddy_request' || type === 'buddy_accepted') && groupId) return navigate(`/social?tab=buddy&group=${groupId}`);
    if (type === 'dua_amen') return navigate(groupId ? `/social?tab=duas&group=${groupId}` : '/social?tab=duas');
    if (groupId) navigate(`/groups/${groupId}`);
  };

  return (
    <div className="stack">
      <div className="page-head row-between">
        <div><h1><Icon name="bell" size={26} /> الإشعارات</h1><p>{unread ? `عندك ${unread} إشعار جديد` : 'كله متقري'}</p></div>
        {unread > 0 && <button className="btn btn-soft btn-sm" onClick={markAll}><Icon name="check" size={16} /> قراءة الكل</button>}
      </div>
      {loading && !items.length ? <SkeletonCard lines={4} h={220} /> : error && !items.length ? <ErrorState message={error} onRetry={reload} /> : !items.length ? (
        <div className="card"><EmptyState icon="bell" title="مفيش إشعارات" /></div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <ul>
            {items.map((n, i) => {
              const d = describeNotification(n);
              return (
                <li key={n.id}>
                  <button className={`notif-row ${n.read ? '' : 'unread'}`} style={{ animationDelay: `${Math.min(i, 12) * 40}ms` }} onClick={() => open(n)}>
                    <span className="notif-icon"><Icon name={d.icon} size={18} /></span>
                    <span className="grow" style={{ textAlign: 'start' }}>
                      <span style={{ display: 'block', fontWeight: n.read ? 500 : 700 }}>{d.text}</span>
                      <span className="muted small">{relativeTime(n.created_at)}</span>
                    </span>
                    {!n.read && <span className="dot" aria-label="غير مقروء" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
