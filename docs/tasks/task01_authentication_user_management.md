# Task 01 — Authentication and User Management

## 1. Summary

Implemented the first MarketPulse module across the MERN application: public registration, login/logout/current-user lookup, protected profile operations, password changes, Admin user management with deactivation/reactivation only, backend RBAC, validation, and centralized API errors. Permanent user deletion is not exposed to preserve historical relationships. Public registration creates only `sales_representative` accounts. The first Admin is provisioned by a controlled environment-based seed script. The User schema contains only name, email, password hash, role, active status, and timestamps.

## 2. Files Changed

- `.gitignore`
- `README.md`
- `backend/.env.example`
- `backend/package.json`, `backend/package-lock.json`
- `backend/app.js`, `backend/server.js`
- `backend/models/User.js`
- `backend/controllers/authController.js`, `backend/controllers/userController.js`
- `backend/routes/authRoutes.js`, `backend/routes/userRoutes.js`
- `backend/middleware/authMiddleware.js`, `backend/middleware/errorMiddleware.js`
- `backend/services/authService.js`, `backend/services/userService.js`
- `backend/scripts/seedAdmin.js`
- `backend/tests/auth.test.js`, `backend/tests/auth.mongo.test.js`
- `frontend/package.json`, `frontend/package-lock.json`, `frontend/index.html`, `frontend/vite.config.js`
- `frontend/src/App.jsx`, `frontend/src/main.jsx`, `frontend/src/styles.css`, `frontend/src/api.js`
- `frontend/src/auth/AuthContext.jsx`
- `frontend/src/components/AppShell.jsx`, `frontend/src/components/Feedback.jsx`, `frontend/src/components/Field.jsx`, `frontend/src/components/ProtectedRoute.jsx`
- `frontend/src/pages/LoginPage.jsx`, `frontend/src/pages/RegisterPage.jsx`, `frontend/src/pages/ProfilePage.jsx`, `frontend/src/pages/UsersPage.jsx`
- `docs/architecture.md`, `docs/workflows.md`, `docs/database_design.md`, `docs/role-permissions.md`, `docs/decisions.md`
- `docs/tasks/task01_authentication_user_management.md`

`AGENTS.md` was not changed because its permanent Task Documentation rule already existed.

## 3. API Endpoints

- `POST /api/auth/register` — validate and create a public sales-representative account; reject privileged role requests.
- `POST /api/auth/login` — validate credentials and issue an expiring JWT session.
- `POST /api/auth/logout` — clear the current session cookie.
- `GET /api/auth/me` — return the authenticated user.
- `GET /api/users/me`, `PUT /api/users/me` — view/update the current user's name and email.
- `PATCH /api/users/me/password` — verify current password, hash replacement, and clear the current cookie.
- `GET /api/users`, `POST /api/users` — Admin list/create users and assign roles.
- `PATCH /api/users/:id` — Admin update, activate, or deactivate users. There is no permanent-delete endpoint.

All API responses use `{ success, message, data }` on success and `{ success, message, errors }` on errors.

## 4. Security Decisions

- Passwords are hashed using `bcryptjs`; the password field is excluded from default model queries and responses.
- JWTs expire after 30 minutes and are sent in an HTTP-only, SameSite Strict cookie; the Secure flag is set in production. No refresh tokens are used.
- JWTs contain only the user ID as `sub`; authentication loads the current MongoDB user and RBAC uses the current database role. Role changes affect existing sessions immediately.
- Public role escalation is rejected. Admin account creation and role assignment are restricted to Admins, except the controlled environment-variable bootstrap script. New passwords must be at least 8 Unicode characters and no more than 72 UTF-8 bytes. The 72-byte cap preserves bcryptjs compatibility.
- Password changes require current-password verification. User inputs and MongoDB IDs are validated; errors use the required response envelope.
- Last-active-admin deactivation/demotion is blocked. Admins can deactivate/reactivate other accounts, which are retained for historical relationships.
- `.env.example` contains placeholders only; `.env` and dependency/build outputs are ignored by Git.

## 5. Test Results

- Backend `npm test` without `MONGODB_TEST_URI`: **passed, 14 tests; 1 opt-in MongoDB integration test skipped**. Mocked coverage includes registration, role escalation, password length limits, JWT/cookie expiry parity, duplicate-key HTTP 409 mapping, login, logout, protected routes, deactivation, existing-session rejection, role changes in existing sessions, absence of DELETE, password changes, last-admin protection, admin management, and own-profile restrictions.
- Backend `node --check` over backend JavaScript files: **passed, 14 files checked**.
- Frontend `npm run build`: **passed** with Vite 6.4.6.
- Frontend `npm audit --audit-level=moderate`: **passed, zero vulnerabilities** after upgrading React Router to the patched 7.x release.
- Backend dependency installation completed with zero reported vulnerabilities.

## 6. Limitations

- The mocked API suite uses an in-memory User model. A separate opt-in MongoDB regression test verifies duplicate-key handling against a real unique index; broader database persistence flows are not covered by integration tests.
- Last-admin mutation serialization is process-local. A multi-instance deployment would need a database-level coordination strategy to preserve this invariant across instances.
- Password changes clear the current browser's cookie, but other previously issued JWTs remain valid until their 30-minute expiry; refresh tokens and token revocation are outside this version's approved scope.
- The frontend was production-built but not manually exercised in a browser.
- The cookie uses SameSite Strict. A cross-site production deployment may require a separately reviewed cookie/CORS policy.

## 7. Documentation Updated

- `README.md`: Task 01 setup, authentication policy, API overview, security/session behavior, and current implementation status.
- `docs/architecture.md`: implemented auth behavior and test runner; cross-site deployment policy remains pending.
- `docs/workflows.md`: public registration, bootstrap Admin, profile/password, and inactive-account behavior.
- `docs/database_design.md`: implemented User fields and password handling.
- `docs/role-permissions.md`: resolved Task 01 registration/role assignment and retained-account policy.
- `docs/decisions.md`: recorded approved registration/bootstrap behavior, subject-only JWTs, and account retention; unrelated decisions remain pending.




## 8. Authentication Security Follow-up

- JWT expiration and cookie `Max-Age` now use one shared 30-minute constant. A regression test checks the JWT `exp - iat` interval and emitted cookie `Max-Age` are both 1,800 seconds.
- Registration, Admin account creation, and password changes enforce a minimum of 8 characters and the existing 72 UTF-8 byte maximum. Frontend password fields mirror the minimum.
- MongoDB duplicate-key errors in registration and Admin account creation are mapped to HTTP 409 with the existing error response envelope. Mocked regressions force error code `11000`.
- `backend/tests/auth.mongo.test.js` is an opt-in integration test controlled by `MONGODB_TEST_URI`. It uses a database name containing `test`, orchestrates concurrent registrations to force a real unique-index race, verifies one HTTP 201 and one HTTP 409, then removes its test record. It passed against local MongoDB at `mongodb://127.0.0.1:27017/marketpulse_task01_auth_test`. The mocked tests remain in place.
- Startup checks require `MONGODB_URI` and a `JWT_SECRET` of at least 32 characters. MongoDB connection is awaited before the HTTP listener starts; failed connections do not start the API. `.env.example` no longer exposes a separate token-expiry setting that could diverge from cookie expiry.
- Verification after these corrections: `MONGODB_TEST_URI=mongodb://127.0.0.1:27017/marketpulse_task01_auth_test npm test` **passed, 15/15 tests including the real MongoDB integration case**; `node --check` **passed for 14 backend JavaScript files**; `npm run build` **passed** with Vite 6.4.6.
- Remaining limitation: integration coverage is limited to the real MongoDB unique-index/duplicate response path; other API database behavior remains covered by mocked tests.