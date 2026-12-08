const { createRelationshipService, LEAD_STAGES } = require('./relationshipService');
function createLeadService(dependencies) { return createRelationshipService({ ...dependencies, kind: 'lead' }); }
module.exports = { createLeadService, LEAD_STAGES };
