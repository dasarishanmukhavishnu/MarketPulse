function createRelationshipController(service, label) {
  const key = label.toLowerCase() === 'lead' ? 'lead' : 'contact';
  const route = (handler) => (req,res,next) => Promise.resolve(handler(req,res)).catch(next);
  return {
    list: route(async (req,res) => res.json({ success:true,message:`${label}s retrieved.`,data:await service.list(req.user,req.query) })),
    get: route(async (req,res) => res.json({ success:true,message:`${label} retrieved.`,data:{[key]:await service.get(req.params.id,req.user)} })),
    create: route(async (req,res) => res.status(201).json({ success:true,message:`${label} created.`,data:{[key]:await service.create(req.user,req.body)} })),
    update: route(async (req,res) => res.json({ success:true,message:`${label} updated.`,data:{[key]:await service.update(req.params.id,req.user,req.body)} })),
  };
}
module.exports = { createRelationshipController };
