import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Field from '../components/Field';
import Feedback from '../components/Feedback';
import { useAuth } from '../auth/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  async function submit(event) {
    event.preventDefault(); setError(''); setLoading(true);
    try { await login(form); navigate(location.state?.from?.pathname || '/profile', { replace: true }); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }
  return <AuthLayout title="Welcome back" subtitle="Sign in to your MarketPulse workspace.">
    <form onSubmit={submit} className="form-stack">
      <Feedback error={error} success={location.state?.message} />
      <Field label="Work email" type="email" name="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      <Field label="Password" type="password" name="password" autoComplete="current-password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
      <button className="primary-button" disabled={loading}>{loading ? 'Signing in...' : 'Sign in'}</button>
    </form>
    <p className="auth-switch">New to MarketPulse? <Link to="/register">Create an account</Link></p>
  </AuthLayout>;
}

export function AuthLayout({ title, subtitle, children }) {
  return <main className="auth-page"><section className="auth-panel"><Link className="brand auth-brand" to="/login"><span className="brand-mark">M</span><span>MarketPulse<small>Sales workspace</small></span></Link><div className="auth-copy"><p className="eyebrow">MARKETPULSE WORKSPACE</p><h1>{title}</h1><p className="muted">{subtitle}</p>{children}</div><p className="auth-footer">Build. Analyze. Prioritize. Convert.</p></section><section className="auth-art" aria-hidden="true"><div className="art-glow"/><div className="art-card"><span className="eyebrow">ACCOUNT SIGNALS</span><div className="signal-score">82<span>/100</span></div><div className="signal-label">High intent account</div><div className="signal-bars"><i/><i/><i/><i/><i/></div><div className="art-line"/></div><div className="art-caption">Know which conversations<br/>to prioritize next.</div></section></main>;
}


