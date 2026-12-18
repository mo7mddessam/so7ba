import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icon from '../Icon.jsx';
import { useNotifications } from '../../context/NotificationsContext.jsx';
import { describeNotification } from '../../utils/notificationText.js';
import { relativeTime } from '../../utils/format.js';

export default function NotificationsDropdown() {
  const { items, unread, markRead, markAll, loading } = useNotifications();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  const openItem = (n) => {
    if (!n.read) markRead(n.id);
    setOpen(false);
    const { groupId } = describeNotification(n);
    if (groupId) navigate(`/groups/${groupId}`);
  };

  return (
    <div ref={ref} className="hdr-end">
      <button className="btn btn-icon" onClick={() => setOpen((o) => !o)} aria-label="الإشعارات" aria-expanded={open}>
        <Icon name="bell" size={21} />
        {unread > 0 && <span className="bell-dot">{unread > 9 ? '9+' : unread}</span>}
      </button>
      {open && (
        <div className="dropdown" style={{ insetInlineStart: 'auto', insetInlineEnd: 0 }}>
          <div className="row-between" style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)' }}>
            <h3>الإشعارات</h3>
            {unread > 0 && <button className="btn btn-sm btn-soft" onClick={markAll}>قراءة الكل</button>}
          </div>
          <ul style={{ maxHeight: 340, overflowY: 'auto' }}>
            {items.slice(0, 6).map((n) => {
              const d = describeNotification(n);
              return (
                <li key={n.id}>
                  <button className={`notif-row ${n.read ? '' : 'unread'}`} onClick={() => openItem(n)}>
                    <span className="notif-icon"><Icon name={d.icon} size={18} /></span>
                    <span className="grow" style={{ textAlign: 'start' }}>
                      <span style={{ display: 'block', fontWeight: n.read ? 500 : 700 }}>{d.text}</span>
                      <span className="muted small">{relativeTime(n.created_at)}</span>
                    </span>
                    {!n.read && <span className="dot" />}
                  </button>
                </li>
              );
            })}
            {!items.length && <li className="center muted" style={{ padding: 28 }}>{loading ? 'جاري التحميل…' : 'مفيش إشعارات'}</li>}
          </ul>
          <Link to="/notifications" onClick={() => setOpen(false)} className="center" style={{ display: 'block', padding: 12, fontWeight: 700, borderTop: '1px solid var(--border)' }}>
            عرض كل الإشعارات
          </Link>
        </div>
      )}
    </div>
  );
}
