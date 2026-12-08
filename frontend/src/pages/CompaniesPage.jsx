import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth/AuthContext';
import Feedback from '../components/Feedback';
import Field from '../components/Field';

const sizes = ['Small', 'Medium', 'Large'];
const statuses = ['Prospect', 'Customer', 'Inactive'];
const formatNumber = (value) => value === undefined || value === null ? '—' : new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(value);
const locationText = (location) => [location?.city, location?.state, location?.country].filter(Boolean).join(', ') || '—';

export default function CompaniesPage() {
  const { user } = useAuth();
  const canManage = ['admin', 'sales_manager'].includes(user?.role);
  const [filters, setFilters] = useState({ search: '', industry: '', city: '', country: '', companySize: '', status: '', sortBy: 'createdAt', sortOrder: 'desc', page: 1, includeArchived: false });
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [companies, setCompanies] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 0, hasNext: false, hasPrevious: false });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(filters.search), 250);
    return () => clearTimeout(timer);
  }, [filters.search]);

  const query = useMemo(() => {
    const params = new URLSearchParams({ page: String(filters.page), limit: '10', sortBy: filters.sortBy, sortOrder: filters.sortOrder });
    if (debouncedSearch.trim()) params.set('search', debouncedSearch.trim());
    for (const field of ['industry', 'city', 'country', 'companySize', 'status']) if (filters[field]) params.set(field, filters[field]);
    if (canManage && filters.includeArchived) params.set('includeArchived', 'true');
    return params.toString();
  }, [filters, debouncedSearch, canManage]);

  useEffect(() => {
    let current = true;
    setLoading(true);
    setError('');
    api(`/companies?${query}`).then((data) => {
      if (current) { setCompanies(data.companies); setPagination(data.pagination); }
    }).catch((err) => { if (current) setError(err.message); })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [query]);

  function changeFilter(name, value) {
    setFilters((previous) => ({ ...previous, [name]: value, page: 1 }));
  }
  const includeArchivedQuery = canManage && filters.includeArchived ? '?includeArchived=true' : '';

  return <div className="page">
    <header className="company-page-heading">
      <div><p className="eyebrow">ACCOUNTS</p><h1>Companies</h1><p className="sub">Browse and manage potential customer accounts.</p></div>
      <div className="company-heading-actions"><span className="count">{pagination.total} companies</span>{canManage && <Link className="primary small" to="/companies/new">Add company</Link>}</div>
    </header>
    <Feedback error={error}/>
    <section className="card company-filter-card" aria-label="Company filters">
      <div className="company-filter-grid">
        <Field label="Search company" name="company-search" type="search" placeholder="Search by name" value={filters.search} onChange={(event) => changeFilter('search', event.target.value)}/>
        <Field label="Industry" name="company-industry" value={filters.industry} onChange={(event) => changeFilter('industry', event.target.value)}/>
        <Field label="City" name="company-city" value={filters.city} onChange={(event) => changeFilter('city', event.target.value)}/>
        <Field label="Country" name="company-country" value={filters.country} onChange={(event) => changeFilter('country', event.target.value)}/>
        <label className="field">Company size<select value={filters.companySize} onChange={(event) => changeFilter('companySize', event.target.value)}><option value="">All sizes</option>{sizes.map((size) => <option key={size}>{size}</option>)}</select></label>
        <label className="field">Status<select value={filters.status} onChange={(event) => changeFilter('status', event.target.value)}><option value="">All statuses</option>{statuses.map((status) => <option key={status}>{status}</option>)}</select></label>
        <label className="field">Sort by<select value={filters.sortBy} onChange={(event) => changeFilter('sortBy', event.target.value)}><option value="createdAt">Date created</option><option value="name">Name</option><option value="intentScore">Intent score</option><option value="annualRevenue">Revenue</option></select></label>
        <label className="field">Order<select value={filters.sortOrder} onChange={(event) => changeFilter('sortOrder', event.target.value)}><option value="desc">Descending</option><option value="asc">Ascending</option></select></label>
      </div>
      {canManage && <label className="company-archived-toggle"><input type="checkbox" checked={filters.includeArchived} onChange={(event) => changeFilter('includeArchived', event.target.checked)}/> Include archived companies</label>}
    </section>
    <section className="card company-table-card">
      {loading ? <p className="center" role="status">Loading companies…</p> : error ? <p className="empty">Companies could not be loaded.</p> : companies.length === 0 ? <p className="empty">No companies match these filters.</p> : <div className="overflow company-table-wrap"><table className="company-table"><thead><tr><th>Company</th><th>Industry</th><th>Location</th><th>Size</th><th>Revenue</th><th>Status</th><th>Intent</th><th>Assigned representative</th></tr></thead><tbody>
        {companies.map((company) => <tr key={company._id}>
          <td><Link to={`/companies/${company._id}${includeArchivedQuery}`}><b>{company.name}</b></Link>{company.isArchived && <small className="company-archived-label">Archived</small>}{company.website && <small><a href={company.website} target="_blank" rel="noreferrer">{company.website}</a></small>}</td>
          <td>{company.industry || '—'}</td><td>{locationText(company.location)}</td><td>{company.companySize}</td><td>{formatNumber(company.annualRevenue)}</td><td>{company.status}</td>
          <td><strong>{company.intentScore ?? 0}</strong><small>{company.intentClassification}</small></td>
          <td>{company.assignedTo?.name || 'Unassigned'}</td>
        </tr>)}
      </tbody></table></div>}
      {!loading && pagination.totalPages > 0 && <div className="company-pagination"><span>Page {pagination.page} of {pagination.totalPages} · {pagination.total} results</span><div><button className="secondary" disabled={!pagination.hasPrevious} onClick={() => setFilters((previous) => ({ ...previous, page: previous.page - 1 }))}>Previous</button><button className="secondary" disabled={!pagination.hasNext} onClick={() => setFilters((previous) => ({ ...previous, page: previous.page + 1 }))}>Next</button></div></div>}
    </section>
  </div>;
}