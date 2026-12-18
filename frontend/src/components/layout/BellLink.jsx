import { Link } from 'react-router-dom';
import Icon from '../Icon.jsx';
import { useNotifications } from '../../context/NotificationsContext.jsx';

// الإشعارات في صفحة واحدة بس — الجرس بيودّي عليها مباشرة.
export default function BellLink() {
  const { unread } = useNotifications();
  return (
    <div className="hdr-end">
      <Link to="/notifications" className={`btn btn-icon bell-link ${unread > 0 ? 'ring' : ''}`} aria-label="الإشعارات">
        <Icon name="bell" size={21} />
        {unread > 0 && <span className="bell-dot" key={unread}>{unread > 9 ? '9+' : unread}</span>}
      </Link>
    </div>
  );
}
