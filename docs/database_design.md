# MarketPulse — Database Design

## 1. Purpose

This document defines the initial MongoDB database design for MarketPulse.

The project specification requires database design before complete backend implementation.

The nine required collections are identified in `project.md`. The relationships and field proposals below are an initial design, not finalized Mongoose schemas.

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

Purpose: Store potential customer company information.

Project-defined fields:

| Field | Description |
|---|---|
| name | Company name |
| website | Company website |
| industry | Business industry |
| location | City or country |
| employeeCount | Approximate employee strength |
| annualRevenue | Estimated annual revenue |
| companySize | Small, Medium or Large |
| status | Prospect, Customer or Inactive |
| intentScore | Calculated buying-intent score |
| createdAt | Record creation date |

The intent score must be calculated by backend business logic.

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
2. Company and lead assignment representation.
3. Whether leads can exist without contacts.
4. Activity visitor identity and company association.
5. Event deduplication and repeated-visit identification.
6. CampaignAccounts fields and uniqueness.
7. Campaign attribution.
8. Lead opportunity value and pipeline calculation.
9. Task overdue handling.
10. Notification recipient and read/unread design.
11. Deletion, archiving and reference-retention behaviour.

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

**Status:** Initial database design proposal — not yet an approved schema.

