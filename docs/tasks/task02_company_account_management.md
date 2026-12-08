# Task 02 — Company and Account Management

**Final review status: COMPLETED / APPROVED** — all required backend tests, real MongoDB integration tests, backend syntax checks, frontend build, and whitespace checks passed.

## Objective and Scope

Implement company account management within the existing MERN application. Scope includes the Company model, backend REST API, role-based record visibility, assignment, archive/restore, server-side listing operations, React company pages, automated tests, and relevant documentation. Contacts, Leads, Activities, intent event scoring, campaigns, analytics, tasks, notifications, and AI remain out of scope.

## Implementation Summary

- Added the Company Mongoose model with validated business fields, required `companySize`, nested `location.city/state/country`, score-derived intent classification, User references, archive state, timestamps, and listing indexes.
- Added a company service/controller/router using the existing dependency-injected Express architecture and error response envelope.
- Added database-side role visibility and server-side search, exact industry filtering, city/country filters, size/status filters, safe sorting, deterministic ID tie-breaking, and pagination.
- Added company creation/edit forms, listing, detail page, status/intent display, search and filter controls, assignment UI, archive/restore UI, role-aware navigation, and responsive styles.
- Added `GET /api/users/assignable` for Admins and Sales Managers. It returns only active Sales Representatives and supports the approved assignment UI. Existing Admin user-list behavior is preserved.
- No new dependencies were added. `project.md` was not modified.

## Approved Company Rules Implemented

- Admins and Sales Managers can view active companies, create/update, assign/unassign, archive/restore, and explicitly include archived records. Sales Managers can assign to any active Sales Representative; no reporting hierarchy was added.
- Sales Representatives can read only companies assigned to their user ID. Marketing Managers have read-only access to non-archived companies and cannot access archived records.
- Assignments are nullable and target existing active `sales_representative` users only. The creator always comes from the authenticated user and cannot be changed through the API.
- Company name is required, trimmed, and limited to 150 characters. Size/status enums, URL, employee count, revenue, and intent score are validated. Classification derives from score thresholds.
- Score/classification, creator, timestamps, and archive fields are protected from client input. Assignment and archive changes use their dedicated endpoints.
- Archive/restore is idempotent and retains the company document. There is no permanent DELETE endpoint and no related-record cascade.
- Archived companies cannot be edited or reassigned until restored; these attempts return HTTP 409. The frontend hides those actions and blocks the edit form for archived records.
- Deactivating an assigned Sales Representative preserves the assignment. The assignment target must be active when a new assignment is made.
- Partial `location` updates preserve omitted components. Explicit null or empty values clear optional fields, including individual location components.
- Pagination rejects page/limit pairs when `(page - 1) * limit` would exceed JavaScript's safe integer range, keeping MongoDB `skip` valid.
- The project `location` field maps to a nested `location` object with `city`, `state`, and `country`.

## API Endpoints

- `GET /api/companies` — role-scoped search/filter/sort/pagination.
- `POST /api/companies` — Admin or Sales Manager create.
- `GET /api/companies/:id` — read a visible company; archived records require `includeArchived=true` for Admin/Sales Manager.
- `PUT /api/companies/:id` — Admin or Sales Manager update business fields.
- `PATCH /api/companies/:id/assignment` — assign active representative or unassign with `null`.
- `PATCH /api/companies/:id/archive` and `PATCH /api/companies/:id/restore` — preserve and manage archived records.
- `GET /api/users/assignable` — Admin/Sales Manager assignment options, limited to active Sales Representatives.

Company list query options: `page`, `limit` (max 100), `search`, `industry`, `city`, `country`, `companySize`, `status`, `includeArchived`, `sortBy`, and `sortOrder`. Default order is `createdAt` descending with an `_id` tie-breaker.

## Files Created or Modified

Created:
- `backend/models/Company.js`
- `backend/services/companyService.js`
- `backend/controllers/companyController.js`
- `backend/routes/companyRoutes.js`
- `backend/tests/company.test.js`
- `backend/tests/company.model.test.js`
- `backend/tests/company.mongo.test.js`
- `frontend/src/pages/CompaniesPage.jsx`
- `frontend/src/pages/CompanyFormPage.jsx`
- `frontend/src/pages/CompanyDetailsPage.jsx`
- `docs/tasks/task02_company_account_management.md`

Modified:
- `backend/app.js`
- `backend/controllers/userController.js`
- `backend/routes/userRoutes.js`
- `frontend/src/App.jsx`
- `frontend/src/components/AppShell.jsx`
- `frontend/src/styles.css`
- `README.md`
- `docs/architecture.md`
- `docs/workflows.md`
- `docs/database_design.md`
- `docs/role-permissions.md`
- `docs/decisions.md`

## Tests and Commands Executed

- `MONGODB_TEST_URI=mongodb://127.0.0.1:27017/marketpulse_task02_company_test npm test` (from `backend/`) — **37 passed, 0 failed, 0 skipped**. Both MongoDB integration tests ran against the dedicated local test database and passed. The Company integration test's seven subtests passed, covering role permissions, archive visibility and mutation restrictions, assignment deactivation, optional-field clearing, partial location updates, and safe pagination.
- `rg --files -g '*.js' -g '!node_modules/**' | xargs -r -n1 node --check` (from `backend/`) — **passed**.
- `npm run build` (from `frontend/`) — **passed**, Vite 6.4.6.
- `git diff --check` — **passed** after removing CR and whitespace from flagged changed lines only.

## Limitations

- Browser-level UI testing is not configured; frontend verification was a production build.
- Contacts, Leads, Activities, and other future related records do not exist yet. Archive behavior is implemented without cascade operations.
- Existing open decisions for other modules remain pending.
