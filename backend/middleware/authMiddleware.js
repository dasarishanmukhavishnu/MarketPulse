const jwt = require('jsonwebtoken');
function createAuthMiddleware({ UserModel }) {
  async function authenticate(req, _res, next) {
    try {
      const token = req.cookies?.accessToken;
      if (!token) return next(Object.assign(new Error('Authentication is required.'), { status: 401 }));
      let payload;
      try { payload = jwt.verify(token, process.env.JWT_SECRET); }
      catch { return next(Object.assign(new Error('Authentication token is invalid or expired.'), { status: 401 })); }
      const user = await UserModel.findById(payload.sub);
      if (!user || !user.isActive) return next(Object.assign(new Error('This account is unavailable.'), { status: 401 }));
      req.user = user; next();
    } catch (error) { next(error); }
  }
  function requireRole(...roles) {
    return (req, _res, next) => req.user && roles.includes(req.user.role)
      ? next() : next(Object.assign(new Error('You do not have permission to perform this action.'), { status: 403 }));
  }
  return { authenticate, requireRole };
}
module.exports = { createAuthMiddleware };

