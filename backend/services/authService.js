const jwt = require('jsonwebtoken');
const JWT_TTL_SECONDS = 30 * 60;
function issueToken(user) { return jwt.sign({ sub: String(user._id) }, process.env.JWT_SECRET, { expiresIn: JWT_TTL_SECONDS }); }
function cookieOptions() { return { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/api', maxAge: JWT_TTL_SECONDS * 1000 }; }
function setAuthCookie(res, token) { res.cookie('accessToken', token, cookieOptions()); }
function clearAuthCookie(res) { res.clearCookie('accessToken', { ...cookieOptions(), maxAge: undefined }); }
module.exports = { issueToken, setAuthCookie, clearAuthCookie, JWT_TTL_SECONDS };

