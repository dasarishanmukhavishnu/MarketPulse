import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

const labels = {
  admin: 'Admin', sales_manager: 'Sales Manager', sales_representative: 'Sales Representative', marketing_manager: 'Marketing Manager',
};

export default function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  async function signOut() { await logout(); navigate('/login', { replace: true }); }
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="/profile"><span className="brand-mark">M</span><span>MarketPulse<small>Sales intelligence</small></span></a>
        <nav aria-label="Main navigation">
          <NavLink to="/profile">My profile</NavLink>
          {user?.role === 'admin' && <NavLink to="/users">User management</NavLink>}
        </nav>
        <div className="sidebar-user"><span className="avatar">{user?.name?.slice(0, 1).toUpperCase()}</span><span>{user?.name}<small>{labels[user?.role]}</small></span></div>
        <button className="text-button signout" onClick={signOut}>Sign out</button>
      </aside>
      <main className="content"><Outlet /></main>
    </div>
  );
}
