const { createRelationshipService } = require('./relationshipService');
function createContactService(dependencies) { return createRelationshipService({ ...dependencies, kind: 'contact' }); }
module.exports = { createContactService };
