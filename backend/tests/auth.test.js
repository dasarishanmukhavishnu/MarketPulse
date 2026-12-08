const { before, beforeEach, after, test } = require('node:test');
const assert = require('node:assert/strict');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
process.env.JWT_SECRET = 'test-secret-value-is-long-enough-for-authentication';
const { createApp } = require('../app');
const { JWT_TTL_SECONDS } = require('../services/authService');
const users = new Map(); let serial = 1; let server; let origin; let cookie = '';
class UserDoc {
  constructor(data) { Object.assign(this, data); this._id ||= String(serial++).padStart(24, '0'); this.createdAt ||= new Date(); }
  async save() { if (!this.password.startsWith('$2')) this.password = await bcrypt.hash(this.password, 4); users.set(this._id, this); return this; }
  async comparePassword(value) { return bcrypt.compare(value, this.password); }
  toSafeObject() { const { password, ...safe } = this; return safe; }
}
class Query {
  constructor(value) { this.value = value; }
  select() { return this; } sort() { return this; }
  then(resolve, reject) { return Promise.resolve(this.value).then(resolve, reject); }
}
const Model = {
  isValidId: (id) => /^[a-f\d]{24}$/i.test(id),
  create: async (data) => { const doc = new UserDoc(data); await doc.save(); return doc; },
  findOne: (where) => new Query([...users.values()].find((u) => Object.entries(where).every(([k,v]) => u[k] === v)) || null),
  findById: (id) => new Query(users.get(String(id)) || null),
  find: () => new Query([...users.values()]),
  countDocuments: async (where) => [...users.values()].filter((u) => Object.entries(where).every(([k,v]) => u[k] === v)).length,
};
async function addUser(data = {}) { return Model.create({ name:'User', email:`person${serial}@example.com`, password:'current-pass', role:'sales_representative', isActive:true, ...data }); }
async function call(path, { method='GET', body, auth=true, session=cookie }={}) {
  const response = await fetch(origin + path, { method, headers:{ ...(body ? {'Content-Type':'application/json'} : {}), ...(auth && session ? {Cookie:session} : {}) }, body:body ? JSON.stringify(body) : undefined });
  const cookies = response.headers.getSetCookie?.() || [];
  const issued = cookies.find((value) => value.startsWith('accessToken='));
  if (issued) cookie = issued.split(';')[0];
  if (cookies.some((value) => value.startsWith('accessToken=;'))) cookie='';
  return { status:response.status, json:await response.json(), cookies };
}
before(async () => { server=createApp({UserModel:Model}).listen(0); await new Promise((resolve)=>server.once('listening',resolve)); origin=`http://127.0.0.1:${server.address().port}`; });
beforeEach(()=>{users.clear();serial=1;cookie='';});
after(async()=>new Promise((resolve,reject)=>server.close((e)=>e?reject(e):resolve())));

test('registration assigns the public role and omits password hashes', async()=>{
  const r=await call('/api/auth/register',{method:'POST',body:{name:'New Rep',email:'REP@example.com',password:'password8'}});
  assert.equal(r.status,201);assert.equal(r.json.data.user.role,'sales_representative');assert.equal(r.json.data.user.email,'rep@example.com');assert.equal('password' in r.json.data.user,false);assert.ok(r.cookies.some(x=>x.includes('HttpOnly')));
});
test('duplicate-key errors during account creation return HTTP 409',async()=>{
  const admin=await addUser({email:'duplicate-admin@example.com',role:'admin'});await call('/api/auth/login',{method:'POST',body:{email:admin.email,password:'current-pass'}});
  const originalCreate=Model.create;Model.create=async()=>{throw Object.assign(new Error('duplicate key'),{code:11000});};
  try { const registration=await call('/api/auth/register',{method:'POST',auth:false,body:{name:'Race',email:'race@example.com',password:'password8'}});assert.equal(registration.status,409);
    const adminCreate=await call('/api/users',{method:'POST',body:{name:'Duplicate',email:'dup@example.com',password:'password8',role:'sales_representative'}});assert.equal(adminCreate.status,409);assert.equal(adminCreate.json.success,false);assert.ok(Array.isArray(adminCreate.json.errors));
  } finally { Model.create=originalCreate; }
});
test('registration rejects privileged role escalation',async()=>{
  const r=await call('/api/auth/register',{method:'POST',auth:false,body:{name:'Admin',email:'a@example.com',password:'password8',role:'admin'}});
  assert.equal(r.status,400);assert.equal(users.size,0);
});
test('registration enforces 8 character minimum and bcrypt byte limit',async()=>{
  const tooShort=await call('/api/auth/register',{method:'POST',auth:false,body:{name:'Short Pass',email:'short@example.com',password:'1234567'}});assert.equal(tooShort.status,400);assert.equal(users.size,0);
  const tooLong=await call('/api/auth/register',{method:'POST',auth:false,body:{name:'Long Pass',email:'long@example.com',password:'a'.repeat(73)}});assert.equal(tooLong.status,400);assert.equal(users.size,0);
});
test('JWT expiry and cookie maxAge both use the 30 minute lifetime',async()=>{
  const user=await addUser({email:'expiry@example.com'});const result=await call('/api/auth/login',{method:'POST',body:{email:user.email,password:'current-pass'}});
  const tokenCookie=result.cookies.find((value)=>value.startsWith('accessToken='));const token=tokenCookie.split(';')[0].slice('accessToken='.length);const payload=jwt.decode(token);
  assert.equal(JWT_TTL_SECONDS,1800);assert.equal(payload.exp-payload.iat,JWT_TTL_SECONDS);assert.match(tokenCookie,/Max-Age=1800/i);
});
test('login accepts correct credentials and rejects incorrect credentials',async()=>{
  await addUser({email:'login@example.com'});
  const ok=await call('/api/auth/login',{method:'POST',body:{email:'LOGIN@example.com',password:'current-pass'}});assert.equal(ok.status,200);assert.equal(ok.json.data.user.email,'login@example.com');
  const bad=await call('/api/auth/login',{method:'POST',auth:false,body:{email:'login@example.com',password:'bad'}});assert.equal(bad.status,401);
});
test('logout clears cookie and protected routes require valid authentication',async()=>{
  assert.equal((await call('/api/users/me',{auth:false})).status,401);
  const user=await addUser({email:'logout@example.com'});await call('/api/auth/login',{method:'POST',body:{email:user.email,password:'current-pass'}});
  assert.equal((await call('/api/auth/me')).status,200);
  const out=await call('/api/auth/logout',{method:'POST'});assert.equal(out.status,200);assert.ok(out.cookies.some(x=>x.startsWith('accessToken=;')));assert.equal((await call('/api/auth/me',{auth:false})).status,401);
});
test('deactivated users cannot authenticate, including with an existing session',async()=>{
  const user=await addUser({email:'inactive@example.com'});await call('/api/auth/login',{method:'POST',body:{email:user.email,password:'current-pass'}});const oldSession=cookie;
  user.isActive=false;
  assert.equal((await call('/api/auth/me',{session:oldSession})).status,401);
  assert.equal((await call('/api/auth/login',{method:'POST',auth:false,body:{email:user.email,password:'current-pass'}})).status,401);
});
test('password change verifies current password, updates hash, and clears session',async()=>{
  const user=await addUser({email:'change@example.com'});await call('/api/auth/login',{method:'POST',body:{email:user.email,password:'current-pass'}});
  assert.equal((await call('/api/users/me/password',{method:'PATCH',body:{currentPassword:'wrong',newPassword:'next-pass8'}})).status,401);
  const tooShort=await call('/api/users/me/password',{method:'PATCH',body:{currentPassword:'current-pass',newPassword:'1234567'}});assert.equal(tooShort.status,400);
  const changed=await call('/api/users/me/password',{method:'PATCH',body:{currentPassword:'current-pass',newPassword:'next-pass8'}});
  assert.equal(changed.status,200);assert.ok(changed.cookies.some(x=>x.startsWith('accessToken=;')));assert.equal(await bcrypt.compare('next-pass8',user.password),true);
  assert.equal((await call('/api/auth/login',{method:'POST',auth:false,body:{email:user.email,password:'current-pass'}})).status,401);
  assert.equal((await call('/api/auth/login',{method:'POST',auth:false,body:{email:user.email,password:'next-pass8'}})).status,200);
});
test('admins can list, create, update and deactivate users; non-admins cannot manage users',async()=>{
  const admin=await addUser({email:'admin2@example.com',role:'admin'});await addUser({email:'rep@example.com'});await call('/api/auth/login',{method:'POST',body:{email:admin.email,password:'current-pass'}});
  const list=await call('/api/users');assert.equal(list.status,200);assert.equal(list.json.data.users.length,2);assert.equal('password' in list.json.data.users[0],false);
  const created=await call('/api/users',{method:'POST',body:{name:'Manager',email:'manager@example.com',password:'initial8',role:'sales_manager'}});assert.equal(created.status,201);const id=created.json.data.user._id;
  const deactivated=await call(`/api/users/${id}`,{method:'PATCH',body:{isActive:false}});assert.equal(deactivated.status,200);assert.equal(deactivated.json.data.user.isActive,false);assert.equal(users.has(id),true);
  cookie='';const rep=await call('/api/auth/register',{method:'POST',auth:false,body:{name:'Rep',email:'rep2@example.com',password:'password8'}});assert.equal(rep.status,201);
  assert.equal((await call('/api/users',{auth:true})).status,403);
});
test('permanent user deletion is not exposed and records remain',async()=>{
  const admin=await addUser({email:'retention-admin@example.com',role:'admin'});const target=await addUser({email:'retained@example.com'});
  await call('/api/auth/login',{method:'POST',body:{email:admin.email,password:'current-pass'}});
  const result=await call(`/api/users/${target._id}`,{method:'DELETE'});
  assert.equal(result.status,404);assert.equal(result.json.success,false);assert.equal(users.has(target._id),true);
});
test('role changes take effect for existing authenticated sessions',async()=>{
  const admin=await addUser({email:'role-admin@example.com',role:'admin'});const target=await addUser({email:'role-user@example.com',role:'sales_manager'});
  await call('/api/auth/login',{method:'POST',auth:false,body:{email:target.email,password:'current-pass'}});
  const existingSession=cookie;const payload=jwt.decode(existingSession.slice('accessToken='.length));assert.equal(payload.role,undefined);assert.equal(payload.sub,target._id);
  cookie='';await call('/api/auth/login',{method:'POST',auth:false,body:{email:admin.email,password:'current-pass'}});const adminSession=cookie;
  assert.equal((await call(`/api/users/${target._id}`,{method:'PATCH',session:adminSession,body:{role:'admin'}})).status,200);
  assert.equal((await call('/api/users',{session:existingSession})).status,200);
  assert.equal((await call(`/api/users/${target._id}`,{method:'PATCH',session:adminSession,body:{role:'sales_representative'}})).status,200);
  assert.equal((await call('/api/users',{session:existingSession})).status,403);
});
test('last active admin cannot be deactivated or demoted',async()=>{
  const admin=await addUser({email:'admin@example.com',role:'admin'});await call('/api/auth/login',{method:'POST',body:{email:admin.email,password:'current-pass'}});
  assert.equal((await call(`/api/users/${admin._id}`,{method:'PATCH',body:{isActive:false}})).status,409);
  assert.equal((await call(`/api/users/${admin._id}`,{method:'PATCH',body:{role:'sales_manager'}})).status,409);
  assert.equal(admin.isActive,true);assert.equal(admin.role,'admin');
});
test('own profile can change name and email but cannot alter role',async()=>{
  const user=await addUser({email:'profile@example.com'});await call('/api/auth/login',{method:'POST',body:{email:user.email,password:'current-pass'}});
  const result=await call('/api/users/me',{method:'PUT',body:{name:'Updated',email:'UPDATED@example.com',role:'admin'}});assert.equal(result.status,400);
  const ok=await call('/api/users/me',{method:'PUT',body:{name:'Updated',email:'UPDATED@example.com'}});assert.equal(ok.status,200);assert.equal(ok.json.data.user.role,'sales_representative');assert.equal(ok.json.data.user.email,'updated@example.com');
});

