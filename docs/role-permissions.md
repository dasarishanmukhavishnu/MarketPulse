# MarketPulse — Roles and Permissions

## 1. Purpose

This document records the user roles and responsibilities defined in `project.md`.

It separates explicitly specified permissions from access-control rules that still need clarification.

## 2. Defined Roles

### Admin

The Admin has complete application access.

Responsibilities:
- Manage users.
- Create and update user accounts, assign roles, and activate/deactivate accounts. Account records are retained; permanent user deletion is not supported by the Task 01 security correction.
- Assign user roles.
- View all companies.
- View all leads and campaigns.
- Access application-wide analytics.
- Manage system settings.

### Sales Manager

Responsibilities:
- View company accounts.
- Manage sales representatives.
- Assign companies and leads to representatives.
- Monitor lead conversion.
- Track sales performance.
- View sales analytics.

### Sales Representative

Responsibilities:
- View assigned companies.
- View company activities.
- Manage assigned leads.
- Update lead status.
- Add follow-up tasks.
- Record notes and interactions.

### Marketing Manager

Responsibilities:
- Create marketing campaigns.
- Define target audiences.
- Select target companies.
- Monitor campaign performance.
- View marketing analytics.

## 2.1 Approved Company Permissions (Task 02)

- **Admin:** View all non-archived companies; create, update, assign/unassign, archive, and restore; include archived records only when explicitly requested.
- **Sales Manager:** Same company access and management as Admin. May assign to any existing, active Sales Representative. No reporting hierarchy is required or added to User.
- **Sales Representative:** Read company listings/details only when assigned to their own user ID. Cannot create, update, assign, archive, or restore. Inaccessible company IDs return 404.
- **Marketing Manager:** Read all non-archived company listings/details for targeting. Cannot view archived companies or mutate company records.

Archived companies cannot be edited or reassigned by Admins or Sales Managers until restored. Archive/restore requests are idempotent. Existing assignments remain intact when a representative is deactivated, while new assignment attempts require an active Sales Representative.

All visibility is applied in backend database queries. The `includeArchived=true` option is available only to Admins and Sales Managers. Company records are archived/restored, not permanently deleted. Assignment targets are validated server-side; a crafted request cannot alter `createdBy` or a representative's assignment.
## 3. Initial Permission Matrix

Legend:
- **Specified:** Explicitly stated in the project document.
- **Partial:** Some responsibility is stated, but exact operation-level access is unclear.
- **Pending:** Must be clarified before implementation.

| Capability | Admin | Sales Manager | Sales Rep | Marketing Manager |
|---|---|---|---|---|
| User management | Specified | Manage sales reps | Pending | Pending |
| View companies | All non-archived; archived on request | All non-archived; archived on request | Assigned, non-archived only | All non-archived, read-only |
| Assign companies | Active Sales Representatives only | Any active Sales Representative | No | No |
| Manage leads | Specified by admin's complete access | Team monitoring and assignment | Assigned leads | Pending |
| Update lead status | Specified by admin's complete access | Pending | Specified | Pending |
| Manage campaigns | Specified by admin's complete access | Pending | Pending | Specified |
| View sales analytics | Global analytics | Specified | Pending | Pending |
| View marketing analytics | Global analytics | Pending | Pending | Specified |
| Manage tasks | Specified by admin's complete access | Pending | Create follow-ups | Pending |
| Manage system settings | Specified | Pending | Pending | Pending |

This matrix is not an authorization implementation specification. It captures the current requirement level.

## 4. Backend Authorization Requirement

The backend must enforce access control for protected operations.

Frontend route protection is not sufficient.

The backend must validate:
1. User authentication.
2. User role.
3. Resource access permissions.
4. Record-level ownership or assignment where applicable.

## 5. Record-Level Access Questions

The project document explicitly states that sales representatives view assigned companies and assigned leads, and that sales managers view leads across their teams.

The following details remain unclear:

- How is a sales representative linked to a sales manager?
- Can a representative view unassigned companies? No; Task 02 limits company visibility to their own assignments.
- Can a representative access another representative's lead?
- Can a sales manager access companies outside their team? Company access is global under Task 02; there is no user reporting hierarchy.
- Can marketing managers view all company details or only campaign-related companies? Task 02 approves read-only access to all non-archived companies.
- Can marketing managers access sales lead information?
- Who can delete or archive companies, leads and campaigns? Task 02 approves archive/restore only for companies, with no permanent deletion; rules for leads and campaigns remain pending.
- Who can reassign a lead after initial assignment?

Company visibility is approved in Section 2.1. The remaining questions concern leads and future modules and must be resolved before those permissions are implemented.

## 2.2 Contact and Lead Permissions (Task 04)

- **Admin and Sales Manager:** Read and manage Contacts and Leads across non-archived companies. May assign Leads only to active Sales Representatives.
- **Sales Representative:** Read/create/update Contacts only within assigned, non-archived companies. Read/update only Leads assigned to their own user ID and belonging to a company currently assigned to them. Cannot create or assign Leads.
- **Marketing Manager:** No Contact or Lead access; the project does not grant access to personal contact details or sales opportunities.
- Permanent Contact and Lead deletion is not exposed. Client-supplied creator and audit fields are rejected.

## 6. Registration and Account Creation

Task 01 resolves this for the initial implementation: public registration creates only `sales_representative` accounts; submitted privileged roles are rejected. Admins create accounts and assign roles. The first Admin is provisioned through an environment-configured seed script. Invitation and approval workflows are not specified.

## 7. Authorization Acceptance Criteria

Before authentication and authorization implementation:

- Every role's responsibilities are documented.
- Record-level visibility is defined.
- Assignment and reassignment permissions are defined.
- Sensitive operations have explicit permissions.
- Backend enforcement rules are documented.
- Frontend navigation reflects backend permissions.

---

**Status:** Company permissions are approved and implemented under Task 02. Other resource and record-level permissions remain pending.


