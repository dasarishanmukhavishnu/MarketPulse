import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

const labels = {
  admin: 'Admin', sales_manager: 'Sales Manager', sales_representative: 'Sales Representative', marketing_manager: 'Marketing Manager',
};

export default function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const pageTitle = location.pathname.endsWith('/edit')
    ? location.pathname.startsWith('/contacts/') ? 'Edit contact' : location.pathname.startsWith('/leads/') ? 'Edit lead' : 'Edit company'
    : location.pathname === '/profile' ? 'My profile'
      : location.pathname === '/users' ? 'User management'
        : location.pathname === '/companies' ? 'Companies'
          : location.pathname === '/companies/new' ? 'Add company'
            : location.pathname.startsWith('/companies/') ? 'Company details'
              : location.pathname === '/contacts' ? 'Contacts'
                : location.pathname === '/contacts/new' ? 'Add contact'
                  : location.pathname.startsWith('/contacts/') ? 'Contact details'
                    : location.pathname === '/leads' ? 'Leads'
                      : location.pathname === '/leads/new' ? 'Add lead'
                        : location.pathname.startsWith('/leads/') ? 'Lead details' : 'Workspace';
  async function signOut() { await logout(); navigate('/login', { replace: true }); }
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="brand" to="/profile"><span className="brand-mark">M</span><span>MarketPulse<small>Sales workspace</small></span></Link>
        <nav aria-label="Main navigation">
          <span className="nav-section-label">Workspace</span>
          <NavLink to="/profile"><span className="nav-marker" aria-hidden="true"/>My profile</NavLink>
          <span className="nav-section-label">Accounts</span>
          <NavLink to="/companies"><span className="nav-marker" aria-hidden="true"/>Companies</NavLink>
          {user?.role !== 'marketing_manager' && <><span className="nav-section-label">Pipeline</span><NavLink to="/contacts"><span className="nav-marker" aria-hidden="true"/>Contacts</NavLink><NavLink to="/leads"><span className="nav-marker" aria-hidden="true"/>Leads</NavLink></>}
          {user?.role === 'admin' && <><span className="nav-section-label">Administration</span><NavLink to="/users"><span className="nav-marker" aria-hidden="true"/>User management</NavLink></>}
        </nav>
        <div className="sidebar-spacer"/>
        <div className="sidebar-user"><span className="avatar">{user?.name?.slice(0, 1).toUpperCase()}</span><span>{user?.name}<small>{labels[user?.role]}</small></span></div>
      </aside>
      <main className="content">
        <header className="topbar">
          <div className="topbar-context"><span className="topbar-dot" aria-hidden="true"/><span>Workspace</span><span aria-hidden="true">/</span><strong>{pageTitle}</strong></div>
          <div className="topbar-actions"><div className="topbar-identity"><span className="avatar">{user?.name?.slice(0, 1).toUpperCase()}</span><span>{user?.name}<small>{labels[user?.role]}</small></span></div><button className="text-button" onClick={signOut}>Sign out</button></div>
        </header>
        <div className="content-inner"><Outlet /></div>
      </main>
    </div>
  );
}
