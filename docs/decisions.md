# MarketPulse — Architecture Decisions and Open Questions

## 1. Purpose

This document records important technical and business decisions for MarketPulse.

`project.md` remains the original requirements source of truth.

This document records:
- Confirmed requirements.
- Decisions that have been approved.
- Unresolved questions.
- Recommendations awaiting approval.

No recommendation in this document becomes an implementation requirement until approved.

## 2. Confirmed Decisions

| Area | Confirmed requirement |
|---|---|
| Application architecture | MERN |
| Frontend | React |
| Backend | Node.js and Express |
| Database | MongoDB with Mongoose |
| API style | REST |
| Authentication | JWT |
| Password security | bcrypt |
| Authorization | Backend-enforced role-based access |
| Notifications | Socket.IO and MongoDB persistence |
| Database collections | Nine specified collections |
| Visitor tracking | Simulated identities are allowed |
| Intent scoring | Backend calculation, maximum 100 |
| Analytics | Real database data and MongoDB aggregation |
| AI features | Optional extensions, not initial requirements |
| Public registration | Sales representative role only; privileged roles assigned by Admin |
| First Admin | Environment-configured bootstrap seed script |
| JWT session | 30-minute JWT in HTTP-only SameSite Strict cookie; subject contains only the user ID; no refresh token |
| User account retention | Admin deactivation/reactivation only; user records are not permanently deleted |
| Company management (Task 02) | Approved Company schema, role-scoped visibility, assignment, search/filter/sort/pagination, and archive/restore rules; permanent Company deletion is not exposed |

## 3. Open Business Decisions

### D-001: User Registration Policy

**Requirement:** Registration and Admin user management are both required.

**Decision:** Public registration creates only `sales_representative` users. Submitted privileged roles are rejected. Admins create users and assign roles. The first Admin is provisioned using environment variables through the controlled seed script.

**Status:** Approved for Task 01 implementation.

### D-012: User Account Retention

**Requirement source:** `project.md` lists user account deletion among Admin responsibilities.

**Approved Task 01 security correction:** Do not expose permanent user deletion. Admins may deactivate or reactivate accounts; user records remain available to preserve historical relationships.

**Status:** Approved for the Task 01 authentication module.
### D-013: Company and Account Management

**Approved Task 02 decisions:** Company size is required and uses Small/Medium/Large; status uses Prospect/Customer/Inactive and defaults to Prospect; location is stored as `location.city`, `location.state`, and `location.country`; intent classification derives from the score. `createdBy`, score/classification, timestamps, and archive fields are server-managed. Admins and Sales Managers can create/update/assign/archive/restore and explicitly request archived companies. Archive and restore are idempotent. Archived companies cannot be edited or reassigned until restored; attempts return HTTP 409. Assignments may be null or reference an active Sales Representative; deactivating an already assigned representative preserves the relationship, while new assignments to inactive users are rejected. Sales Representatives read only their assigned companies. Marketing Managers have read-only access to non-archived companies. Company archival retains the document and relationships; permanent deletion is not exposed. Partial location updates preserve omitted components; null or empty values clear a specified optional field. Pagination rejects page/limit combinations whose calculated MongoDB skip would exceed JavaScript's safe integer range. No Sales Manager reporting hierarchy is added.

**Status:** Approved and implemented for Task 02.

### D-014: Contact and Lead Access (Task 04)

**Decision:** Admins and Sales Managers can manage Contacts and Leads globally. Sales Representatives can read and create/update Contacts only for non-archived companies assigned to them, and can read/update only Leads assigned to themselves for companies assigned to them. Lead creation and lead assignment are restricted to Admins and Sales Managers. Lead assignments target active Sales Representatives. Marketing Managers have no Contact or Lead access because the project defines no such access and these records contain sales information. Permanent deletion is not exposed so references remain valid. Contact email is normalized to lowercase but is not globally unique.

**Status:** Approved for Module 3 implementation.
### D-002: Record-Level Access

**Requirement:** Sales representatives manage assigned companies and leads. Sales managers monitor their teams.

**Resolved for Companies by Task 02:** Admin/Sales Manager global visibility, Sales Representative assignment-only visibility, and Marketing Manager read-only visibility of non-archived records. **Still unresolved:** visibility boundaries for leads and other future resources.

**Recommendation:** Link sales representatives to a sales manager and enforce team and assignment-based access in backend queries.

**Status:** Pending for lead and other future-resource visibility; company visibility is approved in D-013.

### D-003: Assignment Rules

**Requirement:** Sales managers assign companies and leads to representatives.

**Resolved for Companies by Task 02:** Admins and Sales Managers may assign/unassign any company; targets must be active Sales Representatives. **Still unresolved:** assignment and reassignment rules for leads and other future resources.

**Recommendation:** Define assignment and reassignment permissions explicitly for each role.

**Status:** Pending for lead and other future-resource assignment; company assignment is approved in D-013.

### D-004: Repeated Visit Detection

**Requirement:** Repeated website visits contribute +10 points.

**Unresolved question:** What qualifies as a repeated visit?

**Recommendation:** Define a session-aware event rule, with a clearly documented repeat condition and tests.

**Status:** Pending approval.

### D-005: Duplicate Activity Processing

**Requirement:** Accidental duplicate event processing must be prevented.

**Unresolved question:** Which event attributes identify a duplicate?

**Recommendation:** Use a stable event identifier generated by the tracking client or an equivalent server-verifiable idempotency strategy. Define uniqueness and retention behaviour before implementation.

**Status:** Pending approval.

### D-006: Visitor-to-Company Association

**Requirement:** Activity can be associated with a company or visitor ID. Simulated company identities or a demonstration form are allowed.

**Unresolved question:** How does a visitor become associated with a company?

**Recommendation:** Use an explicit demonstration flow that associates a visitor/session with a selected simulated company. Do not implement IP-based company enrichment.

**Status:** Pending approval.

### D-007: Campaign Attribution

**Requirement:** Campaign analytics include enquiries, converted leads and conversion rate.

**Unresolved question:** How should enquiries and conversions be attributed to campaigns?

**Recommendation:** Record an explicit campaign relationship when a demonstration-site enquiry or lead originates from a campaign. Define attribution rules before analytics implementation.

**Status:** Pending approval.

### D-008: Revenue Pipeline

**Requirement:** Dashboard includes estimated value of open opportunities.

**Unresolved question:** The lead specification does not define opportunity value or open-opportunity calculation.

**Recommendation:** Consider adding an opportunity value to leads and defining which lead statuses count as open pipeline.

**Status:** Pending approval.

### D-009: Overdue Tasks

**Requirement:** Overdue is a task status.

**Unresolved question:** Should overdue be stored or calculated from due date and completion state?

**Recommendation:** Consider deriving overdue status from due date and incomplete status to avoid inconsistent data.

**Status:** Pending approval.

### D-010: Company and Lead Deletion

**Requirement:** `project.md` permits company deletion or archiving, campaign deletion or archiving, and lead/contact deletion. Task 02 approves archive/restore only for companies and does not expose permanent company deletion.

**Unresolved question:** How should related records behave when other referenced records are deleted? Company archival and relationship retention are resolved by Task 02.

**Recommendation:** Define archive, deletion and reference-retention rules before implementing destructive operations.

**Status:** Pending for relationships involving leads, contacts, and campaigns; company archive/retention rules are approved in D-013.

### D-011: Brochure Storage

**Requirement:** The demonstration website provides a brochure download.

**Unresolved question:** Where is the brochure stored, and does the application require upload functionality?

**Recommendation:** Start with a static brochure asset unless dynamic uploads are explicitly required. Avoid adding file-storage infrastructure without a need.

**Status:** Pending approval.

## 4. Open Technical Decisions

| ID | Area | Question |
|---|---|---|
| T-001 | Frontend state | Which state-management approach is appropriate? |
| T-002 | Authentication | Task 01 uses an HTTP-only, SameSite Strict cookie for 30-minute JWTs and no refresh tokens. Cross-site deployment policy remains pending. |
| T-003 | Deployment | Will the demo website and main application be deployed separately? |
| T-004 | API design | Is API versioning required? |
| T-005 | Testing | Task 01 uses Node.js built-in `node:test`; other modules may follow this runner. |
| T-006 | Socket.IO | How will authenticated users join notification channels? |
| T-007 | File storage | Is local/static storage sufficient for the brochure? |

## 5. Decision Recording Format

For every approved decision, record:

- Decision ID
- Topic
- Context
- Options considered
- Selected approach
- Reason for selection
- Consequences
- Approval status

## 6. Approval Rules

1. Do not treat recommendations as confirmed requirements.
2. Do not silently invent missing business rules.
3. Review decisions before implementing affected modules.
4. Update this document when a decision is approved.
5. Keep implementation and documentation consistent.
6. Prefer the simplest approach that satisfies the project requirements.

---

**Status:** Initial decision register — multiple decisions remain open.




