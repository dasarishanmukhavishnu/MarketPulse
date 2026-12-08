const { COMPANY_SIZES, COMPANY_STATUSES } = require('../models/Company');

const EDITABLE_FIELDS = ['name', 'website', 'industry', 'location', 'employeeCount', 'annualRevenue', 'companySize', 'status'];
const SYSTEM_FIELDS = ['intentScore', 'intentClassification', 'createdBy', 'createdAt', 'updatedAt', 'isArchived', 'archivedAt'];
const LIST_QUERY_FIELDS = ['page', 'limit', 'search', 'industry', 'city', 'country', 'companySize', 'status', 'includeArchived', 'sortBy', 'sortOrder'];
const SORT_FIELDS = ['name', 'intentScore', 'annualRevenue', 'createdAt'];
const MANAGER_ROLES = ['admin', 'sales_manager'];
const READ_ROLES = ['admin', 'sales_manager', 'sales_representative', 'marketing_manager'];
const WEBSITE_PATTERN = /^https?:\/\//i;

function httpError(message, status = 400, errors = []) {
  return Object.assign(new Error(message), { status, errors });
}
function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
function validateRole(user, roles) {
  if (!user || !roles.includes(user.role)) throw httpError('You do not have permission to perform this action.', 403);
}
function escapeRegExp(value) { return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
function readString(value, name) {
  if (typeof value !== 'string') throw httpError(`${name} must be a string.`);
  return value.trim();
}
function validateWebsite(value) {
  if (typeof value !== 'string') throw httpError('Website must be a valid HTTP or HTTPS URL.');
  const website = value.trim();
  if (!website) return undefined;
  if (!WEBSITE_PATTERN.test(website)) throw httpError('Website must be a valid HTTP or HTTPS URL.');
  try {
    const parsed = new URL(website);
    if (!parsed.hostname) throw new Error('Hostname is required.');
  } catch {
    throw httpError('Website must be a valid HTTP or HTTPS URL.');
  }
  return website;
}
function validateLocation(value) {
  if (!isPlainObject(value)) throw httpError('Location must contain city, state, and country fields.');
  const allowed = ['city', 'state', 'country'];
  if (Object.keys(value).some((key) => !allowed.includes(key))) throw httpError('Location only supports city, state, and country.');
  const location = {};
  for (const field of allowed) {
    if (value[field] !== undefined) {
      location[field] = value[field] === null || value[field] === ''
        ? null
        : readString(value[field], `Location ${field}`) || null;
    }
  }
  return location;
}
function validateCompanyBody(body, { creating = false } = {}) {
  if (!isPlainObject(body)) throw httpError('A company object is required.');
  const keys = Object.keys(body);
  const forbidden = keys.filter((key) => SYSTEM_FIELDS.includes(key));
  if (forbidden.length) throw httpError(`These company fields are managed by the system: ${forbidden.join(', ')}.`);
  const unsupported = keys.filter((key) => !EDITABLE_FIELDS.includes(key));
  if (unsupported.length) throw httpError(`Unsupported company fields: ${unsupported.join(', ')}.`);
  if (!keys.length && !creating) throw httpError('Provide one or more supported company fields.');
  if (creating && body.name === undefined) throw httpError('Company name is required.');
  if (creating && body.companySize === undefined) throw httpError('Company size is required.');

  const cleaned = {};
  if (body.name !== undefined) {
    const name = readString(body.name, 'Company name');
    if (!name || name.length > 150) throw httpError('Company name is required and must be at most 150 characters.');
    cleaned.name = name;
  }
  if (body.website !== undefined) cleaned.website = body.website === null ? undefined : validateWebsite(body.website);
  if (body.industry !== undefined) cleaned.industry = body.industry === null ? undefined : readString(body.industry, 'Industry') || undefined;
  if (body.location !== undefined) cleaned.location = validateLocation(body.location);
  if (body.employeeCount !== undefined) {
    if (body.employeeCount === null || body.employeeCount === '') cleaned.employeeCount = undefined;
    else if (typeof body.employeeCount !== 'number' || !Number.isInteger(body.employeeCount) || body.employeeCount < 0) throw httpError('Employee count must be a non-negative integer.');
    else cleaned.employeeCount = body.employeeCount;
  }
  if (body.annualRevenue !== undefined) {
    if (body.annualRevenue === null || body.annualRevenue === '') cleaned.annualRevenue = undefined;
    else if (typeof body.annualRevenue !== 'number' || !Number.isFinite(body.annualRevenue) || body.annualRevenue < 0) throw httpError('Annual revenue must be a non-negative number.');
    else cleaned.annualRevenue = body.annualRevenue;
  }
  if (body.companySize !== undefined) {
    if (!COMPANY_SIZES.includes(body.companySize)) throw httpError('Company size must be Small, Medium, or Large.');
    cleaned.companySize = body.companySize;
  }
  if (body.status !== undefined) {
    if (!COMPANY_STATUSES.includes(body.status)) throw httpError('Status must be Prospect, Customer, or Inactive.');
    cleaned.status = body.status;
  }
  return cleaned;
}
function parseBooleanQuery(value, name, defaultValue = false) {
  if (value === undefined) return defaultValue;
  if (value === 'true') return true;
  if (value === 'false') return false;
  throw httpError(`${name} must be true or false.`);
}
function parseIntegerQuery(value, name, defaultValue, { max = Number.MAX_SAFE_INTEGER } = {}) {
  if (value === undefined) return defaultValue;
  if (typeof value !== 'string' || !/^\d+$/.test(value)) throw httpError(`${name} must be a positive integer.`);
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > max) throw httpError(`${name} must be between 1 and ${max}.`);
  return parsed;
}
function companyVisibilityFilter(user, includeArchived = false) {
  validateRole(user, READ_ROLES);
  if (includeArchived && !MANAGER_ROLES.includes(user.role)) throw httpError('You cannot view archived companies.', 403);
  const filter = {};
  if (!includeArchived) filter.isArchived = false;
  if (user.role === 'sales_representative') filter.assignedTo = user._id;
  return filter;
}
function parseListQuery(query, user) {
  if (!isPlainObject(query) || Object.keys(query).some((key) => !LIST_QUERY_FIELDS.includes(key))) throw httpError('One or more company query parameters are not supported.');
  const limit = parseIntegerQuery(query.limit, 'limit', 10, { max: 100 });
  // MongoDB skip accepts a signed 64-bit integer, but JS arithmetic must stay safe too.
  const maxPage = Math.floor(Number.MAX_SAFE_INTEGER / limit) + 1;
  const page = parseIntegerQuery(query.page, 'page', 1, { max: maxPage });
  const includeArchived = parseBooleanQuery(query.includeArchived, 'includeArchived');
  const filter = companyVisibilityFilter(user, includeArchived);
  if (query.search !== undefined) {
    const search = readString(query.search, 'Search');
    if (search.length > 150) throw httpError('Search must be at most 150 characters.');
    if (search) filter.name = { $regex: new RegExp(escapeRegExp(search), 'i') };
  }
  if (query.industry !== undefined) {
    const industry = readString(query.industry, 'Industry');
    if (industry) filter.industry = industry;
  }
  for (const field of ['city', 'country']) {
    if (query[field] !== undefined) {
      const value = readString(query[field], field);
      if (value) filter[`location.${field}`] = { $regex: new RegExp(`^${escapeRegExp(value)}$`, 'i') };
    }
  }
  if (query.companySize !== undefined) {
    if (!COMPANY_SIZES.includes(query.companySize)) throw httpError('Company size filter is invalid.');
    filter.companySize = query.companySize;
  }
  if (query.status !== undefined) {
    if (!COMPANY_STATUSES.includes(query.status)) throw httpError('Status filter is invalid.');
    filter.status = query.status;
  }
  const sortBy = query.sortBy === undefined ? 'createdAt' : query.sortBy;
  if (typeof sortBy !== 'string' || !SORT_FIELDS.includes(sortBy)) throw httpError('sortBy is invalid.');
  const sortOrder = query.sortOrder === undefined ? 'desc' : query.sortOrder;
  if (sortOrder !== 'asc' && sortOrder !== 'desc') throw httpError('sortOrder must be asc or desc.');
  const direction = sortOrder === 'asc' ? 1 : -1;
  return { filter, page, limit, sort: { [sortBy]: direction, _id: direction }, includeArchived };
}
function populateCompany(query) {
  return query.populate('assignedTo', 'name role').populate('createdBy', 'name role');
}
function createCompanyService({ CompanyModel, UserModel }) {
  async function list(user, query) {
    const { filter, page, limit, sort } = parseListQuery(query, user);
    const [companies, total] = await Promise.all([
      populateCompany(CompanyModel.find(filter).sort(sort).skip((page - 1) * limit).limit(limit)),
      CompanyModel.countDocuments(filter),
    ]);
    const totalPages = Math.ceil(total / limit);
    return { companies, pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrevious: page > 1 } };
  }
  async function getById(id, user, query) {
    if (!CompanyModel.isValidId(id)) throw httpError('Company ID is invalid.');
    if (!isPlainObject(query) || Object.keys(query).some((key) => key !== 'includeArchived')) throw httpError('One or more company query parameters are not supported.');
    const includeArchived = parseBooleanQuery(query.includeArchived, 'includeArchived');
    const filter = { ...companyVisibilityFilter(user, includeArchived), _id: id };
    const company = await populateCompany(CompanyModel.findOne(filter));
    if (!company) throw httpError('Company not found.', 404);
    return company;
  }
  async function loadForMutation(id) {
    if (!CompanyModel.isValidId(id)) throw httpError('Company ID is invalid.');
    const company = await CompanyModel.findById(id);
    if (!company) throw httpError('Company not found.', 404);
    return company;
  }
  function requireRestored(company) {
    if (company.isArchived) throw httpError('Restore the company before editing or reassigning it.', 409);
  }
  async function create(user, body) {
    validateRole(user, MANAGER_ROLES);
    const companyData = validateCompanyBody(body, { creating: true });
    return CompanyModel.create({ ...companyData, createdBy: user._id, assignedTo: null });
  }
  async function update(id, user, body) {
    validateRole(user, MANAGER_ROLES);
    const company = await loadForMutation(id);
    const changes = validateCompanyBody(body);
    if (changes.location !== undefined) {
      const location = { ...(company.location?.toObject?.() || company.location || {}) };
      for (const [field, value] of Object.entries(changes.location)) {
        if (value === null) delete location[field];
        else location[field] = value;
      }
      changes.location = location;
    }
    requireRestored(company);
    Object.assign(company, changes);
    await company.save();
    return company;
  }
  async function assign(id, user, body) {
    validateRole(user, MANAGER_ROLES);
    if (!isPlainObject(body) || Object.keys(body).some((key) => key !== 'assignedTo') || !Object.hasOwn(body, 'assignedTo')) throw httpError('Provide only assignedTo with a user ID or null.');
    const company = await loadForMutation(id);
    requireRestored(company);
    if (body.assignedTo === null) company.assignedTo = null;
    else {
      if (typeof body.assignedTo !== 'string' || !UserModel.isValidId(body.assignedTo)) throw httpError('Assigned user ID is invalid.');
      const assignee = await UserModel.findById(body.assignedTo);
      if (!assignee) throw httpError('Assigned user was not found.', 404);
      if (!assignee.isActive || assignee.role !== 'sales_representative') throw httpError('Companies can only be assigned to active Sales Representatives.');
      company.assignedTo = assignee._id;
    }
    await company.save();
    return company;
  }
  async function changeArchiveState(id, user, archived) {
    validateRole(user, MANAGER_ROLES);
    const company = await loadForMutation(id);
    if (company.isArchived !== archived) {
      company.isArchived = archived;
      company.archivedAt = archived ? new Date() : null;
      await company.save();
    }
    return company;
  }
  return { list, getById, create, update, assign, archive: (id, user) => changeArchiveState(id, user, true), restore: (id, user) => changeArchiveState(id, user, false) };
}

module.exports = { createCompanyService, validateCompanyBody, parseListQuery, companyVisibilityFilter, httpError, COMPANY_SIZES, COMPANY_STATUSES, SORT_FIELDS };
