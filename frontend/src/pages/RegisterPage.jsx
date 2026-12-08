import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Field from '../components/Field';
import Feedback from '../components/Feedback';
import { useAuth } from '../auth/AuthContext';
import { AuthLayout } from './LoginPage';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  async function submit(event) {
    event.preventDefault(); setError(''); setLoading(true);
    try { await register(form); navigate('/profile', { replace: true }); }
    catch (err) { setError([err.message, ...err.errors].filter(Boolean).join(' ')); }
    finally { setLoading(false); }
  }
  return <AuthLayout title="Create your account" subtitle="Start organizing your sales workspace.">
    <form onSubmit={submit} className="form-stack">
      <Feedback error={error} />
      <Field label="Full name" name="name" autoComplete="name" maxLength="100" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      <Field label="Work email" type="email" name="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      <Field label="Password" type="password" name="password" autoComplete="new-password" minLength={8} required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
      <p className="hint">Public accounts are created with the Sales Representative role.</p>
      <button className="primary-button" disabled={loading}>{loading ? 'Creating account…' : 'Create account'}</button>
    </form>
    <p className="auth-switch">Already registered? <Link to="/login">Sign in</Link></p>
  </AuthLayout>;
}
