import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth/AuthContext';
import Field from '../components/Field';
import Feedback from '../components/Feedback';

export default function ProfilePage() {
  const { user, refreshUser, logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState({ name: user.name, email: user.email });
  const [password, setPassword] = useState({ currentPassword: '', newPassword: '' });
  const [profileState, setProfileState] = useState({ busy: false, error: '', success: '' });
  const [passwordState, setPasswordState] = useState({ busy: false, error: '', success: '' });

  async function saveProfile(event) {
    event.preventDefault(); setProfileState({ busy: true, error: '', success: '' });
    try { await api('/users/me', { method: 'PUT', body: JSON.stringify(profile) }); await refreshUser(); setProfileState({ busy: false, error: '', success: 'Profile saved.' }); }
    catch (err) { setProfileState({ busy: false, error: err.message, success: '' }); }
  }

  async function changePassword(event) {
    event.preventDefault(); setPasswordState({ busy: true, error: '', success: '' });
    try { const data = await api('/users/me/password', { method: 'PATCH', body: JSON.stringify(password) }); setPassword({ currentPassword: '', newPassword: '' }); setPasswordState({ busy: false, error: '', success: data?.message || 'Password changed.' }); await logout(); navigate('/login', { replace: true, state: { message: 'Password updated. Sign in with your new password.' } }); }
    catch (err) { setPasswordState({ busy: false, error: err.message, success: '' }); }
  }

  return <div className="page-wrap"><header className="page-heading"><div><p className="eyebrow">ACCOUNT</p><h1>My profile</h1><p className="muted">Manage your account details and sign-in credentials.</p></div></header>
    <div className="profile-grid"><section className="card"><div className="card-heading"><div><h2>Personal details</h2><p>Update your name and work email.</p></div><span className="large-avatar">{user.name.slice(0, 1).toUpperCase()}</span></div>
      <form className="form-stack" onSubmit={saveProfile}><Feedback error={profileState.error} success={profileState.success}/><Field label="Full name" name="name" required maxLength="100" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })}/><Field label="Work email" type="email" name="email" required value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })}/><div className="role-chip">{user.role.replaceAll('_', ' ')}</div><button className="primary-button compact" disabled={profileState.busy}>{profileState.busy ? 'Saving...' : 'Save changes'}</button></form>
    </section><section className="card"><div className="card-heading"><div><h2>Change password</h2><p>Verify your current password to continue.</p></div><span className="icon-tile"></span></div>
      <form className="form-stack" onSubmit={changePassword}><Feedback error={passwordState.error} success={passwordState.success}/><Field label="Current password" type="password" name="currentPassword" autoComplete="current-password" required value={password.currentPassword} onChange={(e) => setPassword({ ...password, currentPassword: e.target.value })}/><Field label="New password" type="password" name="newPassword" autoComplete="new-password" minLength={8} required value={password.newPassword} onChange={(e) => setPassword({ ...password, newPassword: e.target.value })}/><p className="hint">Use at least 8 characters. Passwords are limited to 72 UTF-8 bytes. You will be signed out after changing your password.</p><button className="primary-button compact" disabled={passwordState.busy}>{passwordState.busy ? 'Updating...' : 'Update password'}</button></form>
    </section></div></div>;
}



