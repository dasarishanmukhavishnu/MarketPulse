import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth/AuthContext';
import Feedback from '../components/Feedback';

const formatNumber = (value) => value === undefined || value === null ? '—' : new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(value);
const formatLocation = (location) => [location?.city, location?.state, location?.country].filter(Boolean).join(', ') || '—';

export default function CompanyDetailsPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const canManage = ['admin', 'sales_manager'].includes(user?.role);
  const [company, setCompany] = useState(null);
  const [assignees, setAssignees] = useState([]);
  const [selectedAssignee, setSelectedAssignee] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadCompany = useCallback(async () => {
    setError('');
    const data = await api(`/companies/${id}${location.search}`);
    setCompany(data.company);
    setSelectedAssignee(data.company.assignedTo?._id || data.company.assignedTo || '');
  }, [id, location.search]);

  useEffect(() => {
    let current = true;
    Promise.all([api(`/companies/${id}${location.search}`), canManage ? api('/users/assignable') : Promise.resolve(null)])
      .then(([companyData, userData]) => {
        if (current) {
          setCompany(companyData.company);
          setSelectedAssignee(companyData.company.assignedTo?._id || companyData.company.assignedTo || '');
          setAssignees(userData?.users || []);
        }
      }).catch((err) => { if (current) setError(err.message); })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [id, location.search, canManage]);

  async function saveAssignment(event) {
    event.preventDefault(); setBusy(true); setError(''); setSuccess('');
    try {
      await api(`/companies/${id}/assignment`, { method: 'PATCH', body: JSON.stringify({ assignedTo: selectedAssignee || null }) });
      await loadCompany(); setSuccess('Assignment updated.');
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  async function setArchived(archived) {
    setBusy(true); setError(''); setSuccess('');
    try {
      const data = await api(`/companies/${id}/${archived ? 'archive' : 'restore'}`, { method: 'PATCH' });
      setCompany(data.company);
      if (archived && !new URLSearchParams(location.search).get('includeArchived')) navigate(`/companies/${id}?includeArchived=true`, { replace: true });
      else await loadCompany();
      setSuccess(archived ? 'Company archived.' : 'Company restored.');
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  if (loading) return <main className="page"><p className="center" role="status">Loading company…</p></main>;
  if (!company) return <main className="page"><Feedback error={error || 'Company not found.'}/><Link to="/companies">Back to companies</Link></main>;

  const assignedId = company.assignedTo?._id || company.assignedTo || '';
  const assigneeAvailable = assignees.some((assignee) => assignee._id === String(assignedId));
  return <div className="page">
    <header className="company-page-heading"><div><p className="eyebrow">COMPANY DETAILS</p><h1>{company.name}</h1><p className="sub">{company.industry || 'Industry not specified'} · {formatLocation(company.location)}</p></div><div className="company-heading-actions"><Link className="secondary" to={`/companies${location.search}`}>All companies</Link>{canManage && !company.isArchived && <Link className="primary small" to={`/companies/${id}/edit${location.search}`}>Edit company</Link>}</div></header>
    <Feedback error={error} success={success}/>
    {company.isArchived && <div className="company-archived-banner">This company is archived. Its record and relationships are retained.</div>}
    <section className="company-detail-grid">
      <article className="card"><div className="card-head"><div><h2>Company profile</h2><p>Account information</p></div><span className="company-status">{company.status}</span></div><dl className="company-detail-list">
        <div><dt>Website</dt><dd>{company.website ? <a href={company.website} target="_blank" rel="noreferrer">{company.website}</a> : '—'}</dd></div>
        <div><dt>Industry</dt><dd>{company.industry || '—'}</dd></div><div><dt>Location</dt><dd>{formatLocation(company.location)}</dd></div>
        <div><dt>Employees</dt><dd>{formatNumber(company.employeeCount)}</dd></div><div><dt>Company size</dt><dd>{company.companySize}</dd></div>
        <div><dt>Annual revenue</dt><dd>{formatNumber(company.annualRevenue)}</dd></div><div><dt>Created by</dt><dd>{company.createdBy?.name || '—'}</dd></div>
        <div><dt>Created</dt><dd>{new Date(company.createdAt).toLocaleDateString()}</dd></div>
      </dl></article>
      <article className="card company-intent-card"><div className="card-head"><div><h2>Buying intent</h2><p>Score managed by backend activity processing</p></div></div><strong className="company-intent-score">{company.intentScore ?? 0}<small>/ 100</small></strong><span className="company-intent-classification">{company.intentClassification || 'Low Intent'}</span></article>
      <article className="card"><div className="card-head"><div><h2>Sales assignment</h2><p>Assignment does not change the company creator.</p></div></div><p className="company-assignee-current">{company.assignedTo?.name || 'Unassigned'}</p>{canManage && !company.isArchived && <form className="company-assignment-form" onSubmit={saveAssignment}><label className="field">Assign to active Sales Representative<select value={selectedAssignee} onChange={(event) => setSelectedAssignee(event.target.value)}><option value="">Unassigned</option>{assignedId && !assigneeAvailable && <option value={assignedId}>{company.assignedTo?.name || 'Current assignee'} (not active)</option>}{assignees.map((assignee) => <option key={assignee._id} value={assignee._id}>{assignee.name}</option>)}</select></label><button className="primary small" disabled={busy}>{busy ? 'Saving…' : 'Save assignment'}</button></form>}{canManage && company.isArchived && <p className="sub">Restore this company before changing its assignment.</p>}</article>
      {canManage && <article className="card"><div className="card-head"><div><h2>Record status</h2><p>{company.isArchived ? 'This company is excluded from normal lists.' : 'Archive to retain the record while hiding it from normal lists.'}</p></div></div><button className="secondary" disabled={busy} onClick={() => setArchived(!company.isArchived)}>{company.isArchived ? 'Restore company' : 'Archive company'}</button></article>}
    </section>
  </div>;
}
