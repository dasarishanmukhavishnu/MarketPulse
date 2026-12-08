const { createCompanyService, httpError } = require('../services/companyService');

function asyncRoute(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res)).catch(next);
}
function createCompanyController({ CompanyModel, UserModel }) {
  const service = createCompanyService({ CompanyModel, UserModel });
  return {
    list: asyncRoute(async (req, res) => {
      const data = await service.list(req.user, req.query);
      res.json({ success: true, message: 'Companies retrieved.', data });
    }),
    create: asyncRoute(async (req, res) => {
      const company = await service.create(req.user, req.body);
      res.status(201).json({ success: true, message: 'Company created.', data: { company } });
    }),
    getById: asyncRoute(async (req, res) => {
      const company = await service.getById(req.params.id, req.user, req.query);
      res.json({ success: true, message: 'Company retrieved.', data: { company } });
    }),
    update: asyncRoute(async (req, res) => {
      const company = await service.update(req.params.id, req.user, req.body);
      res.json({ success: true, message: 'Company updated.', data: { company } });
    }),
    assign: asyncRoute(async (req, res) => {
      const company = await service.assign(req.params.id, req.user, req.body);
      res.json({ success: true, message: 'Company assignment updated.', data: { company } });
    }),
    archive: asyncRoute(async (req, res) => {
      if (req.body && Object.keys(req.body).length) throw httpError('Archive does not accept request fields.');
      const company = await service.archive(req.params.id, req.user);
      res.json({ success: true, message: 'Company archived.', data: { company } });
    }),
    restore: asyncRoute(async (req, res) => {
      if (req.body && Object.keys(req.body).length) throw httpError('Restore does not accept request fields.');
      const company = await service.restore(req.params.id, req.user);
      res.json({ success: true, message: 'Company restored.', data: { company } });
    }),
  };
}
module.exports = { createCompanyController };