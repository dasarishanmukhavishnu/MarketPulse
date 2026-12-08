# MarketPulse — Application Workflows

## 1. Purpose

This document describes the expected user and business workflows of MarketPulse based on `project.md`.

It explains how the application's modules interact without defining unapproved implementation details.

## 2. Main Business Workflow

```text
Admin creates user accounts
          |
          v
Potential companies are added
          |
          v
Contacts are associated
          |
          v
Leads are created and assigned
          |
          v
Visitors interact with demo website
          |
          v
Backend records activities
          |
          v
Buying intent score is calculated
          |
          v
High-intent companies are prioritized
          |
          v
Marketing creates targeted campaigns
          |
          v
Sales representatives follow up
          |
          v
Tasks and notifications are generated
          |
          v
Managers monitor analytics
```

## 3. Authentication Workflow

1. A user opens the application.
2. The user logs in using valid credentials.
3. The backend validates credentials.
4. The backend returns authentication information.
5. The frontend provides access to authorized application pages.
6. Protected backend APIs validate authentication and permissions.
7. Users can view and update their own name and email.
8. Password changes require the current password and clear the current authentication cookie.

Public registration creates an active `sales_representative` account only. A submitted privileged role is rejected. The first Admin is provisioned through the environment-configured seed script; Admins assign roles to other users. Login issues a 30-minute JWT in an HTTP-only cookie. Logout clears the cookie. Inactive users are denied protected API access.

## 4. Company Management Workflow

1. An Admin or Sales Manager creates a company. The backend sets the creator from the authenticated user and initializes its intent score, classification, assignment, and archive state.
2. Admins and Sales Managers can create and update company business fields and assign or unassign companies. Non-null assignments must target an existing, active Sales Representative.
3. The company is saved in MongoDB and appears in the server-paginated listing.
4. Users can search by company name, filter by industry, city, country, size, and status, and sort by name, intent score, revenue, or creation date.
5. Admins and Sales Managers see all non-archived companies and may explicitly include archived records. Sales Representatives see only their assigned companies. Marketing Managers have read-only access to non-archived companies.
6. Admins and Sales Managers may archive or restore a company. Archiving retains the company and its related records; permanent deletion is not exposed.
   Archive and restore are idempotent. An archived company must be restored before its business fields or assignment can change. Deactivating an assigned representative does not clear the assignment; inactive representatives cannot receive new assignments.
7. Company pages display the current intent score and classification. Score calculation belongs to Module 5 and is not implemented by this workflow.
## 5. Contact Management Workflow

Task 04 implements paginated, searchable Contacts linked to non-archived Companies. Admins and Sales Managers can manage all Contacts; Sales Representatives can manage Contacts only for companies assigned to them. Marketing Managers do not have Contact access. Contact email is trimmed and lowercased. Deletion is not exposed.

1. A user selects a company.
2. The user creates a contact associated with that company.
3. The backend validates and stores the contact.
4. The contact appears in the company's contact list.
5. Authorized users can search and update contacts. Permanent deletion is not exposed.

A company may have multiple contacts.

## 6. Lead Management Workflow

Task 04 implements Leads in the seven approved stages (New, Contacted, Qualified, Proposal, Negotiation, Converted, Lost). Each Lead references a Company and active Sales Representative, and may reference a Contact only from that same Company. Admins and Sales Managers manage and assign Leads; Sales Representatives can view/update only their assigned Leads within companies currently assigned to them. Marketing Managers do not have Lead access. Deletion is not exposed.

1. A lead is created.
2. The lead is associated with a company.
3. The lead may also be associated with a contact.
4. The lead is assigned to a sales representative.
5. The representative views assigned leads.
6. The representative updates the lead's status and records notes.
7. Follow-up tasks are handled by the later Tasks module.
8. The lead can eventually be marked Converted or Lost.

Required lead statuses:

- New
- Contacted
- Qualified
- Proposal
- Negotiation
- Converted
- Lost

Sales managers should be able to monitor leads across their teams.

## 7. Website Activity Workflow

The demonstration website contains:

- Homepage
- Product page
- Pricing page
- About page
- Contact page
- Brochure download

Expected workflow:

1. A visitor opens the demonstration website.
2. The visitor is associated with a simulated company identity or visitor identity.
3. The website records relevant activity.
4. The activity is sent to the MarketPulse backend.
5. The backend validates and stores the activity.
6. The activity becomes visible in the corresponding company's activity timeline.
7. A contact form enquiry may optionally create a lead.

Activity information includes:

- Company ID or associated visitor ID
- Event type
- Visited page
- Timestamp
- Session identifier
- Additional metadata where required

Commercial-grade visitor identification is outside the project scope.

## 8. Buying Intent Workflow

1. A new activity is received.
2. The backend checks whether the event has already been processed.
3. The scoring logic calculates the activity contribution.
4. The company's intent score is updated.
5. The score is capped at 100.
6. The company is classified as Low, Medium or High Intent.
7. The updated score and breakdown become available to authorized users.
8. High-intent companies can be prioritized.

Scoring rules:

| Activity | Points |
|---|---:|
| Homepage visit | +5 |
| Product page visit | +10 |
| Pricing page visit | +20 |
| Brochure download | +15 |
| Contact form submission | +30 |
| Repeated website visits | +10 |

Classification:

- 0–39: Low Intent
- 40–69: Medium Intent
- 70–100: High Intent

Repeated-visit detection and duplicate-event rules require a documented decision before implementation.

## 9. Marketing Campaign Workflow

1. A marketing manager creates a campaign.
2. The manager defines target audience criteria.
3. The system identifies companies matching the criteria.
4. The manager selects target companies.
5. The campaign is saved.
6. Campaign status is tracked.
7. Campaign performance is displayed.

Campaign statuses:

- Draft
- Active
- Completed

Campaign analytics must include:

- Total targeted companies
- Total contacts targeted
- Number of enquiries
- Number of converted leads
- Campaign conversion rate

Email delivery and advertising integrations are not mandatory. Engagement may be simulated or recorded through the demonstration website.

Campaign attribution rules remain to be finalized.

## 10. Analytics Workflow

1. The frontend requests dashboard information.
2. The backend retrieves and aggregates database records.
3. The backend applies the user's authorization scope.
4. The backend returns analytical results.
5. The frontend displays metrics and charts.

Required metrics:

- Total companies
- Total contacts
- Total leads
- High-intent accounts
- Active campaigns
- Converted leads
- Conversion rate
- Revenue pipeline

Required charts:

- Leads by status
- Companies by industry
- Monthly lead generation
- Campaign performance
- High-intent companies
- Sales representative performance

Dashboard values must come from actual database records.

## 11. Task Workflow

1. An authorized user creates a task.
2. The task is assigned to a user.
3. The task may be associated with a company or lead.
4. A due date is provided.
5. The assigned user updates task status.
6. The task can be completed.
7. Pending and overdue tasks can be viewed.

Required task statuses:

- Pending
- In Progress
- Completed
- Overdue

The exact handling of overdue status remains a design decision.

## 12. Notification Workflow

The system must generate notifications for:

- A high-intent company being identified.
- A new lead being assigned.
- A follow-up task approaching its due date.
- A lead changing status.
- A campaign reaching its target.

Expected behaviour:

1. A relevant business event occurs.
2. The backend generates a notification.
3. The notification is stored in MongoDB.
4. Socket.IO delivers the notification in real time.
5. The user can view previous notifications.

## 13. End-to-End Expected Outcome

The complete application should demonstrate:

1. An administrator creates user accounts and adds potential companies.
2. Contacts are associated with companies.
3. Sales representatives manage leads and interactions.
4. The demonstration website records visitor activity.
5. The backend calculates buying intent.
6. High-intent companies are identified.
7. Marketing managers create targeted campaigns.
8. Sales representatives receive notifications and manage follow-ups.
9. Managers monitor performance through analytics dashboards.

---

**Status:** Company management workflow approved and implemented under Task 02; remaining workflows are proposals based on project requirements.

