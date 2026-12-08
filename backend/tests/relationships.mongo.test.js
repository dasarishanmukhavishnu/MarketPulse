const { test } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const User = require('../models/User');
const Company = require('../models/Company');
const Contact = require('../models/Contact');
const Lead = require('../models/Lead');
const { createApp } = require('../app');
const { issueToken } = require('../services/authService');

const uri = process.env.MONGODB_TEST_URI;
process.env.JWT_SECRET ||= 'module-three-integration-secret-long-enough';

test('MongoDB contact and lead relationships, validation, stages and authorization', { skip: !uri }, async (t) => {
  assert.match(new URL(uri).pathname, /test/i, 'MONGODB_TEST_URI must use a test database');
  await mongoose.connect(uri);
  await Promise.all([User.init(), Company.init(), Contact.init(), Lead.init()]);
  const suffix = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const prefix = `module3-${suffix}`;
  const users = {};
  const companyIds = [];
  const contactIds = [];
  const leadIds = [];
  let server;
  try {
    for (const [key, role] of Object.entries({ admin:'admin', manager:'sales_manager', rep:'sales_representative', other:'sales_representative', marketer:'marketing_manager' })) {
      users[key] = await User.create({ name:key, email:`${prefix}-${key}@example.test`, password:'module-three-password8', role, isActive:true });
    }
    const a = await Company.create({ name:`${prefix} Company A`, companySize:'Medium', assignedTo:users.rep._id, createdBy:users.admin._id });
    const b = await Company.create({ name:`${prefix} Company B`, companySize:'Small', assignedTo:users.other._id, createdBy:users.admin._id });
    companyIds.push(a._id,b._id);
    server = createApp().listen(0); await new Promise(resolve=>server.once('listening',resolve));
    const origin=`http://127.0.0.1:${server.address().port}`;
    async function call(role,path,method='GET',body) { const res=await fetch(origin+path,{method,headers:{Cookie:`accessToken=${issueToken(users[role])}`,...(body!==undefined?{'Content-Type':'application/json'}:{})},body:body===undefined?undefined:JSON.stringify(body)});return {status:res.status,json:await res.json()}; }
    await t.test('Contact creation, normalized email, details, editing, company integrity and scoped access',async()=>{
      const created=await call('manager','/api/contacts','POST',{firstName:'  Ada ',lastName:'Lovelace',email:'ADA@EXAMPLE.TEST',phone:'555-1212',designation:'Director',company:String(a._id)});
      assert.equal(created.status,201);const c=created.json.data.contact;contactIds.push(c._id);assert.equal(c.email,'ada@example.test');
      const detail=await call('manager',`/api/contacts/${c._id}`);assert.equal(detail.status,200);assert.equal(detail.json.data.contact.company.name,a.name);
      assert.equal((await call('manager',`/api/contacts/${c._id}`,'PUT',{designation:'VP'})).status,200);
      const listing=await call('rep',`/api/contacts?company=${a._id}`);assert.equal(listing.status,200);assert.equal(listing.json.data.contacts.length,1);
      assert.equal((await call('rep',`/api/contacts?company=${b._id}`)).status,404);
      assert.equal((await call('manager','/api/contacts','POST',{firstName:'No',lastName:'Company',email:'bad@example.test',company:'000000000000000000000099'})).status,404);
      assert.equal((await call('manager',`/api/contacts/${c._id}`,'PUT',{createdBy:String(users.rep._id)})).status,400);
      assert.equal((await call('marketer','/api/contacts')).status,403);
    });
    const contact=await Contact.findOne({company:a._id});
    await t.test('Lead creation validates company/contact/assignee, and supports the exact seven stages',async()=>{
      const bad=await call('manager','/api/leads','POST',{name:'Bad pair',company:String(a._id),contact:String(await Contact.create({firstName:'Other',lastName:'Person',email:`other-${suffix}@example.test`,company:b._id,createdBy:users.admin._id,updatedBy:users.admin._id}).then(x=>{contactIds.push(x._id);return x._id;})),assignedTo:String(users.rep._id)});
      assert.equal(bad.status,400);
      const noAssignee=await call('manager','/api/leads','POST',{name:'Missing assignee',company:String(a._id)});assert.equal(noAssignee.status,400);
      const invalidAssignee=await call('manager','/api/leads','POST',{name:'Inactive target',company:String(a._id),assignedTo:String(users.admin._id)});assert.equal(invalidAssignee.status,400);
      const created=await call('manager','/api/leads','POST',{name:'ERP opportunity',source:'Referral',company:String(a._id),contact:String(contact._id),assignedTo:String(users.rep._id),opportunityValue:12000});
      assert.equal(created.status,201);const id=created.json.data.lead._id;leadIds.push(id);
      for(const stage of ['New','Contacted','Qualified','Proposal','Negotiation','Converted','Lost']) assert.equal((await call('manager',`/api/leads/${id}`,'PUT',{stage})).status,200,stage);
      assert.equal((await call('manager',`/api/leads/${id}`,'PUT',{stage:'Won'})).status,400);
      assert.equal((await call('other',`/api/leads/${id}`)).status,404);
      assert.equal((await call('rep',`/api/leads/${id}`)).status,200);
      assert.equal((await call('marketer','/api/leads')).status,403);
      assert.equal((await call('rep',`/api/leads/${id}`,'PUT',{assignedTo:String(users.other._id)})).status,403);
      const detail=await call('manager',`/api/leads/${id}`);assert.equal(detail.json.data.lead.contact.email,'ada@example.test');
    });
    await t.test('Contact and lead listing support server-side search, filters, sort and pagination',async()=>{
      const c=await call('manager',`/api/contacts?search=ada&company=${a._id}&sortBy=lastName&sortOrder=asc&page=1&limit=5`);assert.equal(c.status,200);assert.equal(c.json.data.contacts.length,1);assert.equal(c.json.data.pagination.limit,5);
      const l=await call('manager',`/api/leads?search=ERP&stage=Lost&company=${a._id}&assignedTo=${users.rep._id}&sortBy=createdAt&sortOrder=desc&page=1&limit=5`);assert.equal(l.status,200);assert.equal(l.json.data.leads.length,1);
      assert.equal((await call('manager','/api/leads?page=9007199254740991&limit=100')).status,400);
    });
  } finally {
    if(server)await new Promise(resolve=>server.close(resolve));
    if(leadIds.length)await Lead.deleteMany({_id:{$in:leadIds}});
    if(contactIds.length)await Contact.deleteMany({_id:{$in:contactIds}});
    if(companyIds.length)await Company.deleteMany({_id:{$in:companyIds}});
    await User.deleteMany({email:{$regex:`^${prefix}-`}});
    if(mongoose.connection.readyState)await mongoose.disconnect();
  }
});
