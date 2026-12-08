import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import Field from '../components/Field';
import Feedback from '../components/Feedback';

const roles = ['admin', 'sales_manager', 'sales_representative', 'marketing_manager'];
const roleName = (role) => role.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [busy, setBusy] = useState(true);
  const [action, setAction] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'sales_representative' });

  const loadUsers = useCallback(async () => {
    setBusy(true); setError('');
    try { const data = await api('/users'); setUsers(data.users); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }, []);
  useEffect(() => { loadUsers(); }, [loadUsers]);

  async function createUser(event) {
    event.preventDefault(); setAction(true); setError(''); setSuccess('');
    try { await api('/users', { method: 'POST', body: JSON.stringify(form) }); setForm({ name: '', email: '', password: '', role: 'sales_representative' }); setSuccess('User created.'); await loadUsers(); }
    catch (err) { setError(err.message); }
    finally { setAction(false); }
  }

  async function update(user, changes) {
    setError(''); setSuccess('');
    try { await api(`/users/${user._id}`, { method: 'PATCH', body: JSON.stringify(changes) }); setSuccess('User updated.'); await loadUsers(); }
    catch (err) { setError(err.message); }
  }

  async function edit(user) {
    const name = window.prompt('Full name', user.name);
    if (name === null) return;
    const email = window.prompt('Work email', user.email);
    if (email === null) return;
    await update(user, { name, email });
  }
  return <div className="page-wrap"><header className="page-heading"><div><p className="eyebrow">ADMINISTRATION</p><h1>User management</h1><p className="muted">Create accounts and manage roles and access.</p></div><div className="count-pill">{users.length} accounts</div></header>
    <Feedback error={error} success={success}/>
    <section className="card create-card"><div className="card-heading"><div><h2>Add a user</h2><p>Choose the role that matches their responsibilities.</p></div></div><form className="user-create-form" onSubmit={createUser}><Field label="Full name" name="name" required maxLength="100" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}/><Field label="Work email" name="email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}/><Field label="Temporary password" name="password" type="password" minLength={8} required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}/><label className="field">Role<select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>{roles.map((role) => <option key={role} value={role}>{roleName(role)}</option>)}</select></label><button className="primary-button compact" disabled={action}>{action ? 'Creating...' : 'Create user'}</button></form></section>
    <section className="card users-card"><div className="card-heading"><div><h2>Team accounts</h2><p>Only active users can sign in.</p></div></div>{busy ? <p className="loading-line" role="status">Loading users...</p> : users.length === 0 ? <p className="empty-state">No accounts are available.</p> : <div className="table-scroll"><table><thead><tr><th>User</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead><tbody>{users.map((user) => <tr key={user._id}><td><strong>{user.name}</strong><small>{user.email}</small></td><td><select aria-label={`Role for ${user.name}`} value={user.role} onChange={(e) => update(user, { role: e.target.value })}>{roles.map((role) => <option key={role} value={role}>{roleName(role)}</option>)}</select></td><td><span className={`status ${user.isActive ? 'active' : 'inactive'}`}>{user.isActive ? 'Active' : 'Inactive'}</span></td><td className="row-actions"><button className="small-button" onClick={() => edit(user)}>Edit</button><button className="small-button" onClick={() => update(user, { isActive: !user.isActive })}>{user.isActive ? 'Deactivate' : 'Activate'}</button></td></tr>)}</tbody></table></div>}</section>
  </div>;
}





