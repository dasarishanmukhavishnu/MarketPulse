# Task 04 — Contact and Lead Management

## Objective and Scope

Implement Module 3 Contacts and Leads in the existing MERN architecture. Module 4 activity tracking, intent scoring, campaigns, analytics, tasks and notifications remain out of scope.

## Implementation Summary

- Added separate Contact and Lead Mongoose models with ObjectId references, timestamps, validation and query indexes.
- Added service-layer validation and business logic, controllers, authenticated REST routes and Express app wiring.
- Added server-side search, filtering, sorting, pagination and populated company/contact/assignment details.
- Added Contact and Lead lists, forms, and details using the existing AppShell, API helper, shared controls, tables and CSS foundation.
- Added navigation for Contacts and Leads. Marketing Managers do not see the links; protected frontend routes and backend service checks enforce access.
- Contact form payload construction now omits the Lead-only `contact` property; Lead payloads continue to normalize and send the optional Contact reference.
- No dependencies were added. Existing auth, Company and User behavior was not changed.

## Schema and Decisions

- Contacts store first/last name, normalized lowercase professional email (indexed but not unique), optional phone/job title, required Company reference, optional Sales Representative assignment, immutable creator, updater and timestamps.
- Leads store name, optional source, exact approved stage enum (default New), optional non-negative opportunity value and description, required Company and assigned active Sales Representative references, optional Contact reference, immutable creator, updater and timestamps.
- Lead Contact references are validated against the Lead's Company. Records referencing archived or inaccessible companies are not returned or mutated. Permanent deletion is not exposed.
- Admins and Sales Managers manage records globally for non-archived companies. Sales Representatives manage Contacts only for assigned companies and may view/update only Leads assigned to themselves in companies currently assigned to them; Lead creation/assignment is manager-only. Marketing Managers have no Contact/Lead access. The clarified minimal-access rules are recorded in D-014.

## API Endpoints

- `GET /api/contacts` — paginated Contact search/filter list.
- `POST /api/contacts` — create a Contact.
- `GET /api/contacts/:id` — read a visible Contact with company details.
- `PUT /api/contacts/:id` — update an authorized Contact.
- `GET /api/leads` — paginated Lead search/filter list, including stage/company/assignee filters.
- `POST /api/leads` — manager-created Lead with eligible assignment.
- `GET /api/leads/:id` — read a visible Lead with company, contact and assignee details.
- `PUT /api/leads/:id` — update an authorized Lead; stage validation is enforced server-side.

All endpoints require authentication. API success and error envelopes follow existing conventions.

## Files Changed

- `backend/app.js`
- `backend/models/Contact.js`
- `backend/models/Lead.js`
- `backend/services/relationshipService.js`
- `backend/services/contactService.js`
- `backend/services/leadService.js`
- `backend/controllers/relationshipController.js`
- `backend/routes/contactRoutes.js`
- `backend/routes/leadRoutes.js`
- `backend/tests/relationships.mongo.test.js`
- `backend/tests/company.mongo.test.js` (test-data isolation for parallel full-suite execution)
- `frontend/src/App.jsx`
- `frontend/src/components/AppShell.jsx`
- `frontend/src/pages/RelationshipsPages.jsx`
- `frontend/src/utils/relationshipPayload.js`
- `frontend/tests/relationshipPayload.test.js`
- `frontend/src/styles.css`
- `README.md`
- `docs/database_design.md`
- `docs/decisions.md`
- `docs/role-permissions.md`
- `docs/workflows.md`
- `docs/tasks/task04_contact_lead_management.md`

## Verification

- `MONGODB_TEST_URI=mongodb://127.0.0.1:27017/marketpulse_task04_contact_lead_test npm test` (from `backend/`) — **41 passed, 0 failed, 0 skipped**. The real MongoDB Contact/Lead integration test passed all three subtests; the suite also passed both existing Module 1/2 integration tests.
- `rg --files -g '*.js' -g '!node_modules/**' | xargs -r -n1 node --check` (from `backend/`) — **passed**.
- `npm run build` (from `frontend/`) — **passed**, Vite transformed 53 modules.
- `git diff --check` — **passed**.
- `node tests/relationshipPayload.test.js` (from `frontend/`) — **2 passed**, confirming Contact payloads omit `contact` and Lead payloads retain it.

## Limitations

- No browser automation is configured, so frontend behavior was production-built and reviewed in source but not exercised in a live browser.
- Task/follow-up scheduling and conversion analytics are future modules and were not implemented here.

### Follow-up: Lead assignment payload correction

- Confirmed the API field is `assignedTo`; the backend requires it for Lead creation and accepts assignment only from Admin/Sales Manager to an active Sales Representative. These validations remain unchanged.
- The Lead form had no explicit blank option, allowing the browser to display the first fetched representative while React form state remained empty. Added an explicit required placeholder and client-side payload validation, so an `assignedTo` value must be selected and serialized before a request is sent.
- Sales Representative Lead creation remains disabled by the approved D-014 permissions; their own existing Lead assignment remains available when editing.
- Added focused frontend payload tests for assignment serialization and missing-assignee rejection. See Task 05 closure record for verification output.
