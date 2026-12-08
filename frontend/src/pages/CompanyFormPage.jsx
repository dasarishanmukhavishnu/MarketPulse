import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import Field from '../components/Field';
import Feedback from '../components/Feedback';

const emptyForm = { name: '', website: '', industry: '', city: '', state: '', country: '', employeeCount: '', annualRevenue: '', companySize: '', status: 'Prospect' };
const sizes = ['Small', 'Medium', 'Large'];
const statuses = ['Prospect', 'Customer', 'Inactive'];
function showErrors(error) { return [error.message, ...(error.errors || [])].filter(Boolean).join(' '); }

export default function CompanyFormPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const editing = Boolean(id);
  const [form, setForm] = useState(emptyForm);
  const [archived, setArchived] = useState(false);
  const [loading, setLoading] = useState(editing);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!editing) return;
    let current = true;
    api(`/companies/${id}${location.search}`).then(({ company }) => {
      if (current) {
        setArchived(company.isArchived);
        setForm({ name: company.name || '', website: company.website || '', industry: company.industry || '', city: company.location?.city || '', state: company.location?.state || '', country: company.location?.country || '', employeeCount: company.employeeCount ?? '', annualRevenue: company.annualRevenue ?? '', companySize: company.companySize || '', status: company.status || 'Prospect' });
      }
    }).catch((err) => { if (current) setError(err.message); }).finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [editing, id, location.search]);

  async function submit(event) {
    event.preventDefault(); setBusy(true); setError('');
    const body = {
      name: form.name,
      website: form.website.trim() || null,
      industry: form.industry.trim() || null,
      location: { city: form.city, state: form.state, country: form.country },
      employeeCount: form.employeeCount === '' ? null : Number(form.employeeCount),
      annualRevenue: form.annualRevenue === '' ? null : Number(form.annualRevenue),
      companySize: form.companySize,
      status: form.status,
    };
    try {
      const data = await api(editing ? `/companies/${id}` : '/companies', { method: editing ? 'PUT' : 'POST', body: JSON.stringify(body) });
      navigate(`/companies/${data.company._id}${location.search}`, { replace: true });
    } catch (err) { setError(showErrors(err)); }
    finally { setBusy(false); }
  }

  if (loading) return <main className="page"><p className="center" role="status">Loading company…</p></main>;
  if (editing && error && !form.name) return <main className="page"><Feedback error={error}/><Link to="/companies">Back to companies</Link></main>;
  if (editing && archived) return <main className="page"><Feedback error="Restore this company before editing it."/><Link to={`/companies/${id}${location.search}`}>Back to company details</Link></main>;

  return <div className="page">
    <header className="company-page-heading"><div><p className="eyebrow">ACCOUNTS</p><h1>{editing ? 'Edit company' : 'Add company'}</h1><p className="sub">Company intent values are read-only and managed by backend scoring.</p></div><Link className="secondary" to={editing ? `/companies/${id}${location.search}` : '/companies'}>Cancel</Link></header>
    <section className="card company-form-card"><Feedback error={error}/>
      <form className="company-form-grid" onSubmit={submit}>
        <Field label="Company name" name="name" maxLength={150} required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })}/>
        <Field label="Website" name="website" type="url" placeholder="https://example.com" value={form.website} onChange={(event) => setForm({ ...form, website: event.target.value })}/>
        <Field label="Industry" name="industry" value={form.industry} onChange={(event) => setForm({ ...form, industry: event.target.value })}/>
        <Field label="City" name="city" value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })}/>
        <Field label="State" name="state" value={form.state} onChange={(event) => setForm({ ...form, state: event.target.value })}/>
        <Field label="Country" name="country" value={form.country} onChange={(event) => setForm({ ...form, country: event.target.value })}/>
        <Field label="Employee count" name="employeeCount" type="number" min="0" step="1" value={form.employeeCount} onChange={(event) => setForm({ ...form, employeeCount: event.target.value })}/>
        <Field label="Annual revenue" name="annualRevenue" type="number" min="0" step="any" value={form.annualRevenue} onChange={(event) => setForm({ ...form, annualRevenue: event.target.value })}/>
        <label className="field">Company size<select required value={form.companySize} onChange={(event) => setForm({ ...form, companySize: event.target.value })}><option value="">Choose a size</option>{sizes.map((size) => <option key={size}>{size}</option>)}</select></label>
        <label className="field">Account status<select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>{statuses.map((status) => <option key={status}>{status}</option>)}</select></label>
        <div className="company-form-actions"><button className="primary small" disabled={busy}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Create company'}</button></div>
      </form>
    </section>
  </div>;
}
