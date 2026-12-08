# Task 05 — Lead Assignment Creation Fix

## Objective and scope

Fix the Lead creation form so the POST `/api/leads` request includes the assignment required by the existing backend. Scope was limited to the Lead creation payload and focused verification; backend validation and role permissions were not changed.

## Implementation and decisions

- The backend field is `assignedTo` (Mongoose User reference), and Lead creation rejects a missing assignment.
- Admins and Sales Managers select from `/api/users/assignable`, which returns eligible active Sales Representatives. The form now has an explicit empty placeholder so a first option is not implicitly displayed as selected while application state remains empty.
- Payload construction normalizes selected user objects to their ID and rejects a Lead payload without an assignee before issuing the request.
- Under approved D-014 permissions, Sales Representatives cannot create or assign Leads, so their ID is not used as a creation default. Existing assigned Leads remain editable within the established permissions.
- Backend validation, authorization, APIs, Contact functionality, and `project.md` were not changed.

## Files changed

- `frontend/src/pages/RelationshipsPages.jsx`
- `frontend/src/utils/relationshipPayload.js`
- `frontend/tests/relationshipPayload.test.js`
- `docs/tasks/task04_contact_lead_management.md`
- `docs/tasks/task05_lead_assignment_creation_fix.md`

## Verification

- `MONGODB_TEST_URI=mongodb://127.0.0.1:27017/marketpulse_task04_contact_lead_test npm test` (from `backend/`): **passed**, 41 tests, 0 failed, 0 skipped. This ran against MongoDB; the relationship integration suite verified successful assigned Lead creation and rejection of missing and ineligible assignments.
- `node --test tests/relationshipPayload.test.js` (from `frontend/`): **passed**; its payload assertions cover Contact field omission, Lead `assignedTo` normalization, and missing-assignee rejection.
- `npm run build` (from `frontend/`): **passed**; Vite production build completed.
- `git diff --check`: **passed** with no whitespace errors.

## Limitations

No browser automation suite is configured. The regression is covered at the payload builder level, while the existing MongoDB integration test exercises Lead creation with a real `assignedTo` and rejects missing/ineligible assignments.
