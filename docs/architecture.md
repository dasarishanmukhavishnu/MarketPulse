# MarketPulse — System Architecture

## 1. Purpose

This document describes the planned high-level architecture of MarketPulse.

The architecture must follow the required MERN stack and support the eight functional modules defined in `project.md`.

This document describes the planned system design. Tasks 01 and 02 implement authentication/user management and company/account management; other modules remain planned.

## 2. Architecture Style

MarketPulse will use a client-server architecture.

Main components:

1. MarketPulse frontend
2. Backend API server
3. MongoDB database
4. Demonstration business website

## 3. High-Level Architecture

```text
                  Users
                    |
                    v
          MarketPulse Frontend
                 React
                    |
               HTTP / REST
                    |
                    v
             Backend Server
             Node.js + Express
                    |
        +-----------+-----------+
        |           |           |
        v           v           v
   Controllers   Services   Middleware
        |           |           |
        +-----------+-----------+
                    |
                 Mongoose
                    |
                    v
                 MongoDB


          Demonstration Website
                  React
                    |
              Activity Events
                    |
                    v
             Backend REST API
```

The diagram represents logical communication. The final deployment arrangement is not yet decided.

## 4. Frontend Architecture

Technology:
- React.js
- JavaScript
- React Router
- Axios or Fetch API
- Tailwind CSS or Bootstrap
- Recharts or Chart.js

Responsibilities:
- Display application pages.
- Handle navigation.
- Provide forms and input validation.
- Communicate with backend APIs.
- Display loading, error and success states.
- Protect frontend routes according to authentication and role.
- Display analytics using backend-provided data.

Planned frontend areas:
- Authentication
- Dashboard
- Companies
- Contacts
- Leads
- Campaigns
- Tasks
- Notifications
- User management
- Profile

The current application uses a shared `AppShell` with role-aware navigation and a workspace header for authenticated pages. A shared CSS foundation defines color, typography, spacing, surfaces, forms, tables and responsive breakpoints through native CSS custom properties; it does not add a UI framework. Page-specific CSS extends the shared components where the Company workflow needs specialized tables, filters and detail layouts.

## 5. Backend Architecture

Technology:
- Node.js
- Express.js
- REST APIs
- Mongoose
- JWT
- bcrypt

The backend owns business logic, data validation, authentication, authorization and database operations.

Suggested responsibilities:

| Layer | Responsibility |
|---|---|
| Routes | Define API endpoints |
| Controllers | Handle HTTP requests and responses |
| Services | Implement business logic |
| Models | Define Mongoose schemas |
| Middleware | Authentication, authorization and request handling |
| Config | Database and application configuration |
| Utils | Shared helper functions |

Business logic must remain separate from route definitions.

Centralized error handling and appropriate HTTP status codes are required.

## 6. Database Architecture

MongoDB is the primary persistent data store.

The project specification identifies these collections:

1. Users
2. Companies
3. Contacts
4. Leads
5. Activities
6. Campaigns
7. CampaignAccounts
8. Tasks
9. Notifications

Mongoose schemas must define appropriate fields, types, references, validation, timestamps and indexes.

The detailed database design is maintained in `database_design.md`.

## 7. Demonstration Website

A separate demonstration website represents a fictional ERP software provider.

Required pages:
- Homepage
- Product
- Pricing
- About
- Contact
- Brochure download

Its purpose is to generate simulated visitor activity.

The website sends activity information to the MarketPulse backend. The backend records events and triggers the intent-scoring process.

Commercial-grade visitor identification and IP-based company enrichment are not required.

## 8. Authentication and Authorization

Authentication requirements:
- Password hashing using bcrypt.
- JWT-based authentication with a 30-minute lifetime, a user-ID-only subject, and no refresh tokens.
- JWT is carried in an HTTP-only, SameSite Strict cookie; Secure is enabled in production.
- Public registration creates only `sales_representative` users; privileged roles are assigned by an Admin or the controlled bootstrap script.
- Password changes verify the current password. Inactive users are rejected by protected API middleware.
- Protected frontend routes.
- Protected backend APIs.
- Role-based authorization using the current role loaded from MongoDB on each authenticated request.
- User profile and password management.

The backend must verify user permissions for protected operations.

The detailed role responsibilities and unresolved access boundaries are maintained in `role-permissions.md`.

## 9. Core Business Services

The backend is expected to contain separate business logic for:

- User authentication and management.
- Company and contact management.
- Lead assignment and status management.
- Activity recording.
- Buying-intent calculation.
- Campaign management and audience selection.
- Analytics aggregation.
- Task management.
- Notification creation and delivery.

These are logical responsibilities. Their exact service boundaries will be refined during implementation planning.

## 10. Real-Time Notifications

Socket.IO is required for real-time notification delivery.

MongoDB must also persist notification records so users can access previous notifications.

The exact connection authentication, recipient rules and event names will be decided during backend design.

## 11. Security and Reliability

The architecture must support:

- Backend input validation.
- Password hashing.
- Protected APIs.
- Role-based authorization using the current role loaded from MongoDB on each authenticated request.
- Environment-based secrets.
- Centralized error handling.
- ObjectId validation.
- Missing-record handling.
- Prevention of unauthorized data modification.
- Appropriate database indexes.

## 12. Performance

The application should:

- Use server-side pagination.
- Avoid unnecessary API requests.
- Optimize frequently queried MongoDB fields.
- Use MongoDB aggregation pipelines for relevant analytics.
- Avoid unnecessary frontend re-rendering.

## 13. Pending Architecture Decisions

The following are not finalized:

- Frontend state-management approach.
- The Task 01 token transport and lifecycle are implemented as described above. Cross-site deployment cookie policy remains pending.
- Deployment arrangement for the demonstration website.
- API versioning strategy.
- File storage approach for brochures.
- Socket.IO event and room design.
- Testing approach for modules beyond Task 01 (Task 01 uses Node.js built-in `node:test`).

These decisions should be recorded in `decisions.md` before the affected implementation begins.

## 14. Architecture Principles

1. Follow the MERN stack.
2. Keep frontend and backend responsibilities separate.
3. Keep business logic out of route definitions.
4. Enforce authorization on the backend.
5. Use MongoDB as the source of application data.
6. Avoid unnecessary dependencies.
7. Build modules incrementally.
8. Keep the implementation testable and understandable.
9. Do not implement optional AI features before core functionality is complete.

---

**Status:** Tasks 01 and 02 are implemented; remaining architecture is a proposal pending review.




## 15. Company and Account Management (Task 02)

The Company module uses the existing Express route/controller/service/model layering and Mongoose. Company listing, filtering, sorting, and pagination are database-backed. Backend queries scope record visibility by role; Admins and Sales Managers may explicitly include archived records, Sales Representatives see only assigned companies, and Marketing Managers have read-only access to active companies. Assignments validate active Sales Representative users. Company archives retain documents and references; permanent deletion is not exposed. Company intent classification derives from the stored score; activity-based score calculation remains part of Module 5.
