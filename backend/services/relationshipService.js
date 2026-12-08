const { LEAD_STAGES } = require('../models/Lead');
const MANAGERS = ['admin', 'sales_manager'];
const ROLES = ['admin', 'sales_manager', 'sales_representative', 'marketing_manager'];
const fail = (message, status = 400) => Object.assign(new Error(message), { status });
const validObject = (value) => value && typeof value === 'object' && !Array.isArray(value);
const escape = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function createRelationshipService({ Model, CompanyModel, ContactModel, UserModel, kind }) {
  const isLead = kind === 'lead';
  const fields = isLead ? ['name', 'source', 'stage', 'opportunityValue', 'description', 'company', 'contact', 'assignedTo'] : ['firstName', 'lastName', 'email', 'phone', 'designation', 'company', 'assignedTo'];
  const searchable = isLead ? ['name', 'source'] : ['firstName', 'lastName', 'email', 'designation'];
  async function companyAccess(user, id) {
    if (!CompanyModel.isValidId(id)) throw fail('Company ID is invalid.');
    const query = { _id: id, isArchived: false };
    if (user.role === 'sales_representative') query.assignedTo = user._id;
    const company = await CompanyModel.findOne(query);
    if (!company) throw fail('Company not found.', 404);
    return company;
  }
  async function clean(input, user, creating, current) {
    if (!validObject(input)) throw fail('A record object is required.');
    const keys = Object.keys(input);
    if (keys.some((key) => ['createdBy', 'updatedBy', 'createdAt', 'updatedAt', '_id', '__v'].includes(key))) throw fail('Audit and system fields are managed by the system.');
    if (keys.some((key) => !fields.includes(key))) throw fail('One or more fields are not supported.');
    if (creating && (isLead ? !input.name : !input.firstName || !input.lastName || !input.email)) throw fail('Required fields are missing.');
    if (creating && !input.company) throw fail('Company is required.');
    const out = {};
    for (const key of fields) if (input[key] !== undefined) out[key] = input[key];
    for (const key of searchable) if (out[key] !== undefined) {
      if (typeof out[key] !== 'string') throw fail(`${key} must be a string.`);
      out[key] = out[key].trim();
    }
    if (out.email !== undefined) {
      out.email = out.email.toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(out.email)) throw fail('A valid email address is required.');
    }
    if (out.stage !== undefined && !LEAD_STAGES.includes(out.stage)) throw fail('Lead stage is invalid.');
    if (out.opportunityValue !== undefined && (!Number.isFinite(out.opportunityValue) || out.opportunityValue < 0)) throw fail('Opportunity value must be non-negative.');
    const companyId = String(out.company ?? current?.company);
    if (out.company !== undefined || creating) await companyAccess(user, companyId);
    const effectiveContact = out.contact !== undefined ? out.contact : current?.contact;
    if (isLead && effectiveContact && effectiveContact !== '') {
      if (!ContactModel.isValidId(effectiveContact)) throw fail('Contact ID is invalid.');
      const contact = await ContactModel.findById(effectiveContact);
      if (!contact || String(contact.company) !== companyId) throw fail('Contact must belong to the selected company.', 400);
      if (out.contact !== undefined) out.contact = contact._id;
    } else if (out.contact === null || out.contact === '') out.contact = null;
    if (out.assignedTo !== undefined) {
      if (current?.assignedTo && String(out.assignedTo) === String(current.assignedTo)) {
        out.assignedTo = current.assignedTo;
      } else {
        if (out.assignedTo === null || out.assignedTo === '') {
          if (isLead || !MANAGERS.includes(user.role)) throw fail('This assignment cannot be cleared.');
          out.assignedTo = null;
        } else {
          if (!MANAGERS.includes(user.role) && String(out.assignedTo) !== String(user._id)) throw fail('You cannot assign records to another user.', 403);
          if (!UserModel.isValidId(out.assignedTo)) throw fail('Assigned user ID is invalid.');
          const assignee = await UserModel.findById(out.assignedTo);
          if (!assignee || !assignee.isActive || assignee.role !== 'sales_representative') throw fail('Assignment must target an active Sales Representative.');
          out.assignedTo = assignee._id;
        }
      }
    } else if (isLead && creating) throw fail('Lead assignment is required.');
    return out;
  }
  async function canReadFilter(user) {
    if (!ROLES.includes(user.role)) throw fail('You do not have permission to perform this action.', 403);
    if (user.role === 'marketing_manager') throw fail('You do not have permission to access this resource.', 403);
    const companyQuery = { isArchived: false };
    if (user.role === 'sales_representative') companyQuery.assignedTo = user._id;
    const activeCompanies = await CompanyModel.find(companyQuery).select('_id');
    const filter = { company: { $in: activeCompanies.map((company) => company._id) } };
    if (isLead && user.role === 'sales_representative') filter.assignedTo = user._id;
    return filter;
  }
  async function list(user, query) {
    if (!validObject(query) || Object.keys(query).some((key) => !['page','limit','search','stage','company','assignedTo','sortBy','sortOrder'].includes(key))) throw fail('Unsupported query parameter.');
    const page = Number(query.page || 1); const limit = Number(query.limit || 10);
    if (!Number.isSafeInteger(page) || page < 1 || !Number.isSafeInteger(limit) || limit < 1 || limit > 100 || !Number.isSafeInteger((page - 1) * limit)) throw fail('Pagination values are invalid.');
    const filter = await canReadFilter(user);
    if (query.search) { const s = String(query.search).trim().slice(0,150); filter.$or = searchable.map((field) => ({ [field]: new RegExp(escape(s), 'i') })); }
    if (query.stage) { if (!isLead || !LEAD_STAGES.includes(query.stage)) throw fail('Stage filter is invalid.'); filter.stage = query.stage; }
    if (query.company) {
      if (!CompanyModel.isValidId(query.company)) throw fail('Company ID is invalid.');
      if (user.role === 'sales_representative') await companyAccess(user, query.company);
      filter.company = { $in: [query.company] };
    }
    if (query.assignedTo && MANAGERS.includes(user.role)) {
      if (!UserModel.isValidId(query.assignedTo)) throw fail('Assigned user ID is invalid.');
      const assignee = await UserModel.findById(query.assignedTo);
      if (!assignee || assignee.role !== 'sales_representative') throw fail('Assigned user is invalid.');
      filter.assignedTo = assignee._id;
    }
    const sortBy = query.sortBy || 'createdAt'; const allowedSort = [...searchable, 'createdAt', ...(isLead ? ['stage','opportunityValue'] : [])];
    if (!allowedSort.includes(sortBy) || !['asc','desc',undefined].includes(query.sortOrder)) throw fail('Sort options are invalid.');
    const direction = query.sortOrder === 'asc' ? 1 : -1;
    const [items,total] = await Promise.all([Model.find(filter).sort({[sortBy]:direction,_id:direction}).skip((page-1)*limit).limit(limit).populate('company','name').populate('assignedTo','name role'),Model.countDocuments(filter)]);
    return { [isLead?'leads':'contacts']: items, pagination: { page, limit, total, totalPages: Math.ceil(total/limit), hasNext: page < Math.ceil(total/limit), hasPrevious: page > 1 } };
  }
  async function get(id,user) {
    if (!Model.isValidId(id)) throw fail('Record ID is invalid.');
    const filter = await canReadFilter(user); filter._id = id;
    let query = Model.findOne(filter).populate('company','name isArchived assignedTo').populate('assignedTo','name role').populate('createdBy','name');
    if (isLead) query = query.populate('contact','firstName lastName email');
    const item = await query;
    if (!item) throw fail('Record not found.',404);
    if (!isLead) await companyAccess(user, item.company._id || item.company);
    else await companyAccess(user, item.company._id || item.company);
    return item;
  }
  async function save(id,user,input,creating) {
    if (!MANAGERS.includes(user.role) && !(user.role === 'sales_representative' && (!isLead || !creating))) throw fail('You do not have permission to perform this action.',403);
    let record;
    if (creating) record = new Model({ createdBy: user._id, updatedBy: user._id });
    else { if (!Model.isValidId(id)) throw fail('Record ID is invalid.'); record = await Model.findById(id); if (!record) throw fail('Record not found.',404); if (!MANAGERS.includes(user.role) && String(record.assignedTo) !== String(user._id)) throw fail('Record not found.',404); await companyAccess(user, record.company); }
    Object.assign(record, await clean(input,user,creating,record), { updatedBy:user._id });
    await record.save();
    return record;
  }
  return { list, get, create:(u,b)=>save(null,u,b,true), update:(id,u,b)=>save(id,u,b,false) };
}
module.exports = { createRelationshipService, LEAD_STAGES, fail };
