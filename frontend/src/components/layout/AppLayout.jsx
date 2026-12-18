import { Link, NavLink, Outlet } from 'react-router-dom';
import Icon from '../Icon.jsx';
import Logo from '../Logo.jsx';
import Avatar from '../Avatar.jsx';
import DevCredit from '../DevCredit.jsx';
import ThemeToggle from '../ThemeToggle.jsx';
import BellLink from './BellLink.jsx';
import { NAV } from './NavItems.js';
import { useAuth } from '../../context/AuthContext.jsx';

export default function AppLayout() {
  const { user, avatarUrl, logout } = useAuth();
  return (
    <div className="shell">
      <aside className="sidebar" aria-label="القائمة الرئيسية">
        <Logo />
        {NAV.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `side-item ${isActive ? 'active' : ''}`}>
            <Icon name={n.icon} size={22} /> {n.label}
          </NavLink>
        ))}
        <div className="spacer" />
        <div className="row" style={{ padding: '0 8px' }}>
          <ThemeToggle />
          <button className="btn btn-ghost grow btn-sm" onClick={logout}><Icon name="logout" size={16} /> خروج</button>
        </div>
        <DevCredit />
      </aside>

      <div className="main-area">
        <header className="app-header">
          <Link to="/profile" className="hdr-start hdr-avatar" aria-label="حسابي">
            <Avatar name={user?.display_name} url={avatarUrl} />
          </Link>
          <Link to="/" className="hdr-logo" aria-label="الرئيسية"><Logo /></Link>
          <BellLink />
        </header>
        <main className="page">
          <Outlet />
          <DevCredit className="dev-credit-inline mobile-credit" />
        </main>
      </div>

      <nav className="bottom-nav" aria-label="التنقل">
        {NAV.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <Icon name={n.icon} size={23} />
            <span>{n.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
