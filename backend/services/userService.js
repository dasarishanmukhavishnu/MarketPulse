let mutationQueue = Promise.resolve();
async function withAdminMutationLock(operation) {
  const previous = mutationQueue; let release;
  mutationQueue = new Promise((resolve) => { release = resolve; });
  await previous;
  try { return await operation(); } finally { release(); }
}
async function ensureNotLastActiveAdmin(UserModel, user, changes) {
  const remainsAdmin = changes.role === undefined || changes.role === 'admin';
  const remainsActive = changes.isActive === undefined || changes.isActive === true;
  if (!user.isActive || user.role !== 'admin' || (remainsAdmin && remainsActive)) return;
  if (await UserModel.countDocuments({ role: 'admin', isActive: true }) <= 1) {
    throw Object.assign(new Error('The last active admin cannot be deleted, deactivated, or demoted.'), { status: 409 });
  }
}
module.exports = { withAdminMutationLock, ensureNotLastActiveAdmin };
