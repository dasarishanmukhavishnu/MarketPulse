# MarketPulse — Database Design

## 1. Purpose

This document defines the initial MongoDB database design for MarketPulse.

The project specification requires database design before complete backend implementation.

The nine required collections are identified in `project.md`. Task 02 approves and implements the Company schema below. Other collection relationships and field proposals remain an initial design, not finalized Mongoose schemas.

## 2. Database Technology

- Database: MongoDB
- ODM: Mongoose
- Hosting: MongoDB Atlas or local MongoDB
- Data format: BSON documents

## 3. Required Collections

| Collection | Responsibility |
|---|---|
| Users | Application users and roles |
| Companies | Target business accounts |
| Contacts | People associated with companies |
| Leads | Potential sales opportunities |
| Activities | Website activity records |
| Campaigns | Marketing campaigns |
| CampaignAccounts | Companies associated with campaigns |
| Tasks | Follow-up tasks |
| Notifications | User notifications |

The project document uses the name `CampaignAccounts` in its collection list. Its purpose is to represent the association between campaigns and companies.

## 4. Proposed Relationships

```text
Users
  |
  | assigned to / created by
  |
  +---------- Leads
  |
  +---------- Tasks
  |
  +---------- Notifications
  |
  +---------- Campaigns


Companies
  |
  +---------- Contacts
  |
  +---------- Leads
  |
  +---------- Activities
  |
  +---------- CampaignAccounts
  |
  +---------- Tasks


Campaigns
  |
  +---------- CampaignAccounts
                 |
                 +---------- Companies
```

This is a logical relationship diagram. Exact reference directions and cardinalities must be confirmed during schema design.

## 5. Initial Collection Design

### 5.1 Users

Purpose: Store application user information.

Task 01 implements the required user identity and authentication fields plus active status:
- `name`
- `email` (unique, normalized to lowercase)
- `password` (bcrypt hash; excluded from default queries and API responses)
- `role` (one of the four required roles)
- `isActive`
- Mongoose creation and update timestamps

Required roles:
- Admin
- Sales Manager
- Sales Representative
- Marketing Manager

Potential additional fields such as account status, manager relationship and profile details require schema-level decisions.

Password values must be securely hashed. Plaintext passwords must never be stored.

### 5.2 Companies

Task 02 implements the approved Company schema. The location name used in the project specification is represented as a nested `location` document with `city`, `state`, and `country` fields.

| Field | Description |
|---|---|
| `name` | Required, trimmed, maximum 150 characters |
| `website` | Optional validated HTTP/HTTPS URL |
| `industry` | Optional free-text industry |
| `location.city`, `location.state`, `location.country` | City, state, and country components |
| `employeeCount` | Optional non-negative integer |
| `annualRevenue` | Optional non-negative number |
| `companySize` | Required enum: Small, Medium, Large |
| `status` | Prospect, Customer, Inactive; defaults to Prospect |
| `intentScore` | Backend-managed number from 0 through 100; defaults to 0 |
| `intentClassification` | Derived on validation: Low, Medium, or High Intent using the approved score bands |
| `assignedTo` | Nullable User reference; assignments target active Sales Representatives |
| `createdBy` | Required immutable User reference set from the authenticated creator |
| `isArchived` | Boolean; defaults to false |
| `archivedAt` | Nullable archive timestamp |
| `createdAt`, `updatedAt` | Mongoose timestamps |

Intent scoring events and score updates belong to Module 5. Company APIs reject client attempts to set score/classification, creator, timestamps, or archive fields. Assignment changes use the dedicated assignment endpoint. Archived companies cannot be edited or reassigned until restored. Existing assignments remain when a representative is deactivated, but inactive users cannot receive new assignments. Partial location updates preserve omitted components; explicit null or empty values clear the selected optional value. Archiving preserves the document and existing relationships; there is no permanent Company delete endpoint.

Indexes support normal and assigned-company listing with archive state and stable creation ordering. Additional filter indexes should be added only if observed query patterns require them.
### 5.3 Contacts

Purpose: Store people associated with companies.

Project-defined fields:

| Field | Description |
|---|---|
| firstName | Contact's first name |
| lastName | Contact's last name |
| email | Email address |
| phone | Contact number |
| designation | Job title |
| companyId | Associated company |
| createdAt | Creation timestamp |

One company may have multiple contacts.

Task 04 implements Contact fields `firstName`, `lastName`, normalized lowercase `email`, optional `phone` and `designation`, required Company reference, optional assigned Sales Representative, immutable `createdBy`, `updatedBy`, and timestamps. Contact email is indexed but not globally unique. Permanent deletion is not exposed.

### 5.4 Leads

Purpose: Store potential sales opportunities.

Project-defined relationships:
- Associated company
- Associated contact
- Assigned sales representative

Project-defined functionality:
- Lead status
- Notes
- Follow-up scheduling
- Conversion tracking

Required statuses:
- New
- Contacted
- Qualified
- Proposal
- Negotiation
- Converted
- Lost

Task 04 implements `name`, optional `source`, required `stage` (default `New`), optional non-negative `opportunityValue` and `description`, required Company and active Sales Representative references, optional Contact reference, immutable `createdBy`, `updatedBy`, timestamps, and indexes for assignment/stage and company. A referenced Contact must belong to the same Company. Permanent deletion is not exposed.

Additional fields such as opportunity value, source, conversion date and assignment history require decisions before finalizing the schema.

### 5.5 Activities

Purpose: Store website visitor activity records.

Project-defined information:

| Field | Description |
|---|---|
| companyId or visitorId | Company or associated visitor |
| eventType | Activity type |
| visitedPage | Visited page |
| timestamp | Event timestamp |
| sessionId | Session identifier |
| metadata | Additional event information |

Activities contribute to buying-intent scoring.

An event-deduplication mechanism is required, but its exact identifier and uniqueness strategy remain undecided.

### 5.6 Campaigns

Purpose: Store marketing campaign information.

Project-defined fields:

| Field | Description |
|---|---|
| name | Campaign name |
| description | Campaign objective |
| targetIndustry | Target industry |
| targetLocation | Target geographic audience |
| minimumIntentScore | Minimum intent score |
| startDate | Campaign start date |
| endDate | Campaign end date |
| status | Draft, Active or Completed |
| createdBy | Marketing manager |

Campaign performance must include targeted companies, targeted contacts, enquiries, converted leads and conversion rate.

### 5.7 CampaignAccounts

Purpose: Associate companies with campaigns.

This collection is required by the project specification.

Its exact fields, uniqueness constraints and relationship behaviour must be finalized during schema design.

The association should support selecting and viewing target companies for campaigns.

### 5.8 Tasks

Purpose: Store follow-up tasks.

Project-defined functionality:
- Task creation
- Assignment to users
- Association with companies or leads
- Due dates
- Status updates
- Completion

Required statuses:
- Pending
- In Progress
- Completed
- Overdue

The exact fields and overdue-status behaviour require a design decision.

### 5.9 Notifications

Purpose: Store user notifications.

Required notification triggers:
- High-intent company identified
- New lead assigned
- Follow-up task approaching due date
- Lead status changed
- Campaign reaches target

Notification recipient, message format, read/unread state and event references require final schema decisions.

Notifications must persist in MongoDB and support real-time delivery through Socket.IO.

## 6. Data Relationship Expectations

The database design must support:

- One company having multiple contacts.
- Leads referencing their associated company and contact.
- Leads being assigned to sales representatives.
- Activities being associated with a company or visitor.
- Campaigns being associated with multiple companies.
- Tasks being assigned to users and associated with companies or leads.
- Notifications being associated with their intended users.

The exact cardinality and optionality of each relationship must be validated before implementation.

## 7. Validation and Data Integrity

Mongoose schemas must define:

- Appropriate data types.
- Required fields.
- Enum validation for fixed statuses and roles.
- Reference validation.
- Timestamps.
- Appropriate indexes.
- Consistent relationship handling.

Additional integrity rules must be documented before schema implementation.

## 8. Indexing Considerations

Indexes should support frequently used operations.

Potential indexing areas:

- Company name and search fields.
- Company industry, location, size and status.
- Company intent score and annual revenue.
- Contact company reference and searchable contact fields.
- Lead company, contact, assigned user and status.
- Activity company/visitor reference and timestamp.
- Campaign status and targeting fields.
- CampaignAccounts campaign and company references.
- Task assigned user, status and due date.
- Notification recipient and creation time.

These are index candidates, not final index declarations. Actual indexes should be chosen based on query patterns and uniqueness requirements.

## 9. Analytics Considerations

The database must support dashboard queries for:

- Leads grouped by status.
- Companies grouped by industry.
- Monthly lead generation.
- Campaign performance.
- High-intent companies.
- Sales representative performance.
- Revenue pipeline.

Relevant analytical queries should use MongoDB aggregation pipelines.

Revenue pipeline calculation cannot be finalized until the lead opportunity-value field and the definition of an open opportunity are agreed.

## 10. Pending Database Decisions

1. User-to-manager relationship.
2. Company assignment is implemented by Task 02; lead assignment representation remains pending.
3. Whether leads can exist without contacts.
4. Activity visitor identity and company association.
5. Event deduplication and repeated-visit identification.
6. CampaignAccounts fields and uniqueness.
7. Campaign attribution.
8. Lead opportunity value and pipeline calculation.
9. Task overdue handling.
10. Notification recipient and read/unread design.
11. Company archive/restore and retention are approved in Task 02. Deletion, archiving and reference-retention behaviour for other resources remains pending.

Do not create final Mongoose schemas until these decisions are reviewed.

## 11. Database Design Acceptance Criteria

Before backend implementation:

- All nine required collections are represented.
- Relationships are documented.
- Required fields and data types are identified.
- Fixed status and role values are defined.
- Validation requirements are documented.
- Index candidates are reviewed.
- Ambiguous business rules are recorded.
- An ER diagram is prepared and reviewed.

---

**Status:** Company schema approved and implemented under Task 02; other collection designs remain proposals.

